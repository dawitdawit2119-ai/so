import { Button } from "@/shared/common/ui/button";
import { ChevronRight } from "lucide-react";

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-sm font-semibold text-foreground">{title}</div>

      {actionLabel && onAction && (
        <Button variant="ghost" size="sm" onClick={onAction} className="gap-1">
          {actionLabel} <ChevronRight className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
