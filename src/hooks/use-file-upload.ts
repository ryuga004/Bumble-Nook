import { useCallback, useRef, useState } from "react";
import type { UploadedAssetDto } from "@/lib/api-types";
import { UPLOAD_RULES, type UploadRole } from "@/lib/validation";
import { useAdminDispatch } from "@/store/hooks";
import { uploadFile } from "@/store/upload-file";

export type UploadItem = {
  localId: string;
  file: File;
  progress: number;
  status: "uploading" | "done" | "error";
  asset?: UploadedAssetDto;
  error?: string;
};

function validate(file: File, role: UploadRole) {
  const rule = UPLOAD_RULES[role];
  if (!rule.types.includes(file.type)) return "File type not allowed";
  if (file.size === 0) return "File is empty";
  if (file.size > rule.maxBytes) return `File must be ${Math.round(rule.maxBytes / 1024 / 1024)} MB or smaller`;
  return null;
}

export function useFileUpload(role: UploadRole, onUploaded: (asset: UploadedAssetDto) => void) {
  const dispatch = useAdminDispatch();
  const [items, setItems] = useState<UploadItem[]>([]);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const patch = useCallback((localId: string, changes: Partial<UploadItem>) => {
    setItems((current) => current.map((item) => (item.localId === localId ? { ...item, ...changes } : item)));
  }, []);

  const addFiles = useCallback(
    (files: File[]) => {
      const added = files.map((file): UploadItem => {
        const error = validate(file, role);
        return {
          localId: crypto.randomUUID(),
          file,
          progress: 0,
          status: error ? "error" : "uploading",
          error: error ?? undefined,
        };
      });
      setItems((current) => [...current.filter((item) => item.status !== "done"), ...added]);
      for (const item of added) {
        if (item.status !== "uploading") continue;
        queue.current = queue.current.then(async () => {
          try {
            const asset = await uploadFile(dispatch, item.file, role, (progress) =>
              patch(item.localId, { progress }),
            );
            patch(item.localId, { status: "done", progress: 100, asset });
            onUploaded(asset);
          } catch (error) {
            const message = (error as { message?: string })?.message ?? "Upload failed";
            patch(item.localId, { status: "error", error: message });
          }
        });
      }
    },
    [dispatch, onUploaded, patch, role],
  );

  const dismiss = useCallback((localId: string) => {
    setItems((current) => current.filter((item) => item.localId !== localId));
  }, []);

  const pendingCount = items.filter((item) => item.status === "uploading").length;

  return { items, addFiles, dismiss, pendingCount, isUploading: pendingCount > 0 };
}
