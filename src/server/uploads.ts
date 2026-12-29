import "server-only";
import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import type { UploadedAssetDto, UploadTicketDto } from "@/lib/api-types";
import {
  deleteObjects,
  headObject,
  presignUpload,
  presignView,
  readObjectHead,
  UPLOAD_URL_TTL_SECONDS,
} from "@/lib/storage";
import { EXTENSIONS, matchesMagicBytes, type UploadRole } from "@/lib/validation";
import { badRequest, HttpError, notFoundError } from "@/server/http";
import { mediaUrl } from "@/server/listings";

const { asset, listing } = schema;

export async function createUpload(input: {
  role: UploadRole;
  contentType: string;
  size: number;
  filename: string;
}): Promise<UploadTicketDto> {
  const id = randomUUID();
  const key = `uploads/${id}.${EXTENSIONS[input.contentType]}`;
  await db.insert(asset).values({
    id,
    role: input.role,
    key,
    contentType: input.contentType,
    sizeBytes: input.size,
    originalName: input.filename,
    status: "pending",
  });
  const uploadUrl = await presignUpload(key, input.contentType, input.size);
  return {
    assetId: id,
    uploadUrl,
    method: "PUT",
    headers: { "Content-Type": input.contentType },
    expiresIn: UPLOAD_URL_TTL_SECONDS,
  };
}

async function reject(id: string, key: string, message: string): Promise<never> {
  await deleteObjects([key]);
  await db.delete(asset).where(eq(asset.id, id));
  throw new HttpError(422, "invalid_upload", message);
}

export async function confirmUpload(id: string): Promise<UploadedAssetDto> {
  const row = await db.query.asset.findFirst({ where: eq(asset.id, id) });
  if (!row) throw notFoundError("Upload not found");
  if (row.status === "ready") throw badRequest("Upload already confirmed");
  if (row.status !== "pending") throw notFoundError("Upload not found");

  const head = await headObject(row.key);
  if (!head) throw badRequest("File has not been uploaded yet");
  if (head.size !== row.sizeBytes) await reject(id, row.key, "Uploaded file size does not match");
  if (head.contentType !== row.contentType) await reject(id, row.key, "Uploaded file type does not match");
  const bytes = await readObjectHead(row.key);
  if (!matchesMagicBytes(row.contentType, bytes)) await reject(id, row.key, "File content does not match its type");

  const [updated] = await db
    .update(asset)
    .set({ status: "ready" })
    .where(and(eq(asset.id, id), eq(asset.status, "pending")))
    .returning();
  return {
    id: updated.id,
    url: mediaUrl(updated.id),
    contentType: updated.contentType,
    originalName: updated.originalName,
    role: updated.role as UploadRole,
    sizeBytes: updated.sizeBytes,
  };
}

export async function discardUpload(id: string): Promise<{ id: string }> {
  const [row] = await db
    .update(asset)
    .set({ status: "delete_pending" })
    .where(and(eq(asset.id, id), isNull(asset.listingId)))
    .returning();
  if (!row) throw notFoundError("Upload not found or attached to a listing");
  const { deleted } = await deleteObjects([row.key]);
  if (deleted.length) await db.delete(asset).where(eq(asset.id, id));
  return { id };
}

export async function resolveMedia(
  id: string,
  opts: { admin: boolean; download: boolean },
): Promise<string | null> {
  const [row] = await db
    .select({ a: asset, status: listing.status })
    .from(asset)
    .leftJoin(listing, eq(listing.id, asset.listingId))
    .where(eq(asset.id, id))
    .limit(1);
  if (!row) return null;
  const a = row.a;
  if (opts.admin) {
    if (a.status === "delete_pending") return null;
  } else if (a.status !== "ready" || row.status !== "published" || a.role === "download") {
    return null;
  }
  return presignView(a.key, a.originalName, opts.download ? "attachment" : "inline");
}
