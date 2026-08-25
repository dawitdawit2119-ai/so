// Status Badge Component
import { Badge } from "@/shared/common/ui/badge";
import { getStatusLabel, getStatusColor } from "../../../utils/dashboard-v2-utils";
import { TaskStatus } from "../../../types/okr-reports-v2.types";

interface StatusBadgeProps {
  status: TaskStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <Badge className={`${getStatusColor(status)} border`} variant="outline">
      {getStatusLabel(status)}
    </Badge>
  );
};
