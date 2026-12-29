import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { UploadItem } from "@/hooks/use-file-upload";

export function UploadList({ items, onDismiss }: { items: UploadItem[]; onDismiss: (localId: string) => void }) {
  const active = items.filter((item) => item.status !== "done");
  const uploaded = items.filter((item) => item.status === "done");
  return (
    <>
      {active.length > 0 && (
        <ul className="grid gap-3">
          {active.map((item) => (
            <li key={item.localId} className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{item.file.name}</span>
                {item.status === "uploading" ? (
                  <span className="text-muted-foreground tabular-nums">{item.progress}%</span>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Dismiss ${item.file.name}`}
                    onClick={() => onDismiss(item.localId)}
                  >
                    <XIcon aria-hidden />
                  </Button>
                )}
              </div>
              {item.status === "uploading" ? (
                <Progress value={item.progress} aria-label={`Uploading ${item.file.name}`} />
              ) : (
                <p className="text-sm text-destructive">{item.error}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      <div aria-live="polite" className="sr-only">
        {active.map((item) => (
          <p key={item.localId}>
            {item.status === "error" ? `${item.file.name}: ${item.error}` : `Uploading ${item.file.name}`}
          </p>
        ))}
        {uploaded.map((item) => (
          <p key={item.localId}>{item.file.name} uploaded</p>
        ))}
      </div>
    </>
  );
}
