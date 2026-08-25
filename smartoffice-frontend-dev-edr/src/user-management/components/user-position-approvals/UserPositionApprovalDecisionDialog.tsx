import { CheckCircle2, XCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Textarea } from "@/shared/common/ui/textarea";
import type { EmployeePositionChangeRequest } from "@/user-management/services/api/employeePositionChangeRequestService";
import type { UserPositionApprovalDecision } from "./UserPositionApprovalActions";

interface UserPositionApprovalDecisionDialogProps {
  decision: {
    type: UserPositionApprovalDecision;
    item: EmployeePositionChangeRequest;
  } | null;
  comment: string;
  isSubmitting: boolean;
  onCommentChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function UserPositionApprovalDecisionDialog({
  decision,
  comment,
  isSubmitting,
  onCommentChange,
  onClose,
  onSubmit,
}: UserPositionApprovalDecisionDialogProps) {
  return (
    <Dialog
      open={Boolean(decision)}
      onOpenChange={(open) => !open && !isSubmitting && onClose()}
    >
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span
              className={
                decision?.type === "approve"
                  ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
                  : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
              }
            >
              {decision?.type === "approve" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
            </span>
            <DialogTitle>
              {decision?.type === "approve" ? "Approve" : "Reject"} position
              change request
            </DialogTitle>
          </div>
          <DialogDescription>
            {decision?.type === "approve"
              ? "Confirm this employee position change request."
              : "Confirm that this employee position change request should be rejected."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor="decision-comment" className="text-sm font-medium">
            Comment
          </label>
          <Textarea
            id="decision-comment"
            value={comment}
            onChange={(event) => onCommentChange(event.target.value)}
            placeholder="Add a comment for this decision"
            rows={4}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={decision?.type === "reject" ? "destructive" : "default"}
            disabled={isSubmitting}
            onClick={onSubmit}
          >
            {isSubmitting
              ? "Submitting..."
              : decision?.type === "approve"
                ? "Approve"
                : "Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
