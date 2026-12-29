import type { UploadedAssetDto, UploadTicketDto } from "@/lib/api-types";
import type { UploadRole } from "@/lib/validation";
import { adminApi } from "./admin-api";
import type { AdminDispatch } from "./admin-store";

function putFile(ticket: UploadTicketDto, file: File, onProgress?: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const fail = (status: number | string) =>
      reject({ status, code: "UPLOAD_FAILED", message: "Upload failed" });
    const xhr = new XMLHttpRequest();
    xhr.open(ticket.method, ticket.uploadUrl);
    for (const [name, value] of Object.entries(ticket.headers)) xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : fail(xhr.status));
    xhr.onerror = () => fail("FETCH_ERROR");
    xhr.onabort = () => fail("FETCH_ERROR");
    xhr.send(file);
  });
}

export async function uploadFile(
  dispatch: AdminDispatch,
  file: File,
  role: UploadRole,
  onProgress?: (pct: number) => void,
): Promise<UploadedAssetDto> {
  const ticket = await dispatch(
    adminApi.endpoints.createUpload.initiate({
      role,
      contentType: file.type,
      size: file.size,
      filename: file.name,
    }),
  ).unwrap();

  try {
    await putFile(ticket, file, onProgress);
  } catch (error) {
    void dispatch(adminApi.endpoints.discardUpload.initiate(ticket.assetId));
    throw error;
  }

  return dispatch(adminApi.endpoints.confirmUpload.initiate(ticket.assetId)).unwrap();
}
