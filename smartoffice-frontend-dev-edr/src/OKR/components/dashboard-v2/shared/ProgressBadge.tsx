// Progress Badge Component
import { Badge } from "@/shared/common/ui/badge";
import { getProgressColor, formatProgress } from "../../../utils/dashboard-v2-utils";

interface ProgressBadgeProps {
  progress: number | null | undefined;
  size?: "sm" | "md" | "lg";
}

export const ProgressBadge = ({ progress, size = "md" }: ProgressBadgeProps) => {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  return (
    <Badge 
      className={`${getProgressColor(progress)} border font-semibold ${sizeClasses[size]}`}
      variant="outline"
    >
      {formatProgress(progress)}
    </Badge>
  );
};
