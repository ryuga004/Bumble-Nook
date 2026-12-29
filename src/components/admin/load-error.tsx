import { Button } from "@/components/ui/button";
import { errorMessage } from "./api-errors";

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border p-8 text-center">
      <p className="text-sm text-destructive">{errorMessage(error)}</p>
      <Button variant="outline" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
