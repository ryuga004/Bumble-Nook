import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertAdmin, UnauthorizedError, type AdminUser } from "@/lib/admin";
import { config } from "@/lib/config";

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new HttpError(400, "bad_request", message, details);
export const notFoundError = (message = "Not found") => new HttpError(404, "not_found", message);
export const conflict = (message: string) => new HttpError(409, "conflict", message);

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

function pgCode(error: unknown): string | undefined {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.cause?.code ?? e?.code;
}

export function toErrorResponse(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, details: error.details } },
      { status: error.status },
    );
  }
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in required" } }, { status: 401 });
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { error: { code: "validation_error", message: error.issues[0]?.message ?? "Invalid input", details: z.flattenError(error) } },
      { status: 422 },
    );
  }
  const code = pgCode(error);
  if (code === "23505") {
    return NextResponse.json({ error: { code: "conflict", message: "A record with this value already exists" } }, { status: 409 });
  }
  if (code === "23503") {
    return NextResponse.json({ error: { code: "conflict", message: "This record is still in use" } }, { status: 409 });
  }
  console.error(error);
  return NextResponse.json({ error: { code: "internal_error", message: "Something went wrong" } }, { status: 500 });
}

export async function readJson<T extends z.ZodType>(request: NextRequest, schema: T): Promise<z.output<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest("Body must be valid JSON");
  }
  return schema.parse(body);
}

export function readQuery<T extends z.ZodType>(request: NextRequest, schema: T): z.output<T> {
  return schema.parse(Object.fromEntries(request.nextUrl.searchParams));
}

export const uuidParam = (value: string) => {
  const parsed = z.uuid().safeParse(value);
  if (!parsed.success) throw notFoundError();
  return parsed.data;
};

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function assertSameOrigin(request: NextRequest) {
  if (SAFE_METHODS.has(request.method)) return;
  const origin = request.headers.get("origin");
  if (!origin || origin !== config.siteOrigin) {
    throw new HttpError(403, "forbidden", "Cross-origin request rejected");
  }
}

type Ctx<P> = { params: Promise<P> };

export function adminRoute<P = Record<string, never>>(
  handler: (request: NextRequest, ctx: { params: P; admin: AdminUser }) => Promise<Response>,
) {
  return async (request: NextRequest, ctx: Ctx<P>) => {
    try {
      assertSameOrigin(request);
      const admin = await assertAdmin();
      const res = await handler(request, { params: await ctx.params, admin });
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    } catch (error) {
      const res = toErrorResponse(error);
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }
  };
}

export function publicRoute<P = Record<string, never>>(
  handler: (request: NextRequest, ctx: { params: P }) => Promise<Response>,
) {
  return async (request: NextRequest, ctx: Ctx<P>) => {
    try {
      return await handler(request, { params: await ctx.params });
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
