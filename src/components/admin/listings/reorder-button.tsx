import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export function ReorderButton(props: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      focusableWhenDisabled
      className="data-disabled:cursor-default data-disabled:opacity-50"
      {...props}
    />
  );
}
