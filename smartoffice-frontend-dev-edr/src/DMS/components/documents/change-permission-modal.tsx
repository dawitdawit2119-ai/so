import React from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/shared/common/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { toast } from "sonner";

export type ChangePermissionRole = "viewer" | "editor" | "owner";
export type ShareSource = "employee" | "group";

export interface ChangePermissionModalProps {
  open: boolean;
  title?: string;
  description?: string;
  currentRole?: ChangePermissionRole;
  shareSource?: ShareSource;
  loading?: boolean;
  error?: string | null;
  canDownload?: boolean;
  onClose: () => void;
  onConfirm: (
    role: ChangePermissionRole,
    canDownload: boolean,
  ) => Promise<void>;
}

export function ChangePermissionModal({
  open,
  title = "Change Permission",
  description,
  currentRole = "viewer",
  shareSource = "employee",
  loading = false,
  error,
  canDownload = true,
  onClose,
  onConfirm,
}: ChangePermissionModalProps) {
  const { t } = useTranslation();
  const [selectedRole, setSelectedRole] =
    React.useState<ChangePermissionRole>(currentRole);
  const [selectedCanDownload, setSelectedCanDownload] =
    React.useState(canDownload);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setSelectedRole(currentRole);
      setSelectedCanDownload(canDownload);
    }
  }, [open, currentRole, canDownload]);

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true);
      await onConfirm(selectedRole, selectedCanDownload);
    } catch (e: any) {
      console.error("Error updating permission:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isChanged =
    selectedRole !== currentRole || selectedCanDownload !== canDownload;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md border border-dms-border bg-dms-surface shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-dms-text-strong-strong">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-sm text-dms-text-secondary">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <label className="block text-sm font-medium text-dms-text-strong-strong mb-2">
              {t("dms.modals.permission.role", "Permission")}
            </label>
            <Select
              value={selectedRole}
              onValueChange={(val) =>
                setSelectedRole(val as ChangePermissionRole)
              }
            >
              <SelectTrigger className="h-9 border border-dms-border bg-dms-surface text-dms-text-strong-strong">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border border-dms-border bg-dms-surface">
                <SelectItem
                  value="viewer"
                  className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                >
                  {t("dms.modals.permission.roles.viewer", "Viewer")}
                  <span className="text-xs text-dms-text-secondary text-dms-text-disabled ml-2">
                    (read only)
                  </span>
                </SelectItem>
                <SelectItem
                  value="editor"
                  className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                >
                  {t("dms.modals.permission.roles.editor", "Editor")}
                  <span className="text-xs text-dms-text-secondary text-dms-text-disabled ml-2">
                    (can edit)
                  </span>
                </SelectItem>
                <SelectItem
                  value="owner"
                  className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                  disabled
                >
                  {t("dms.modals.permission.roles.owner", "Owner")}
                  <span className="text-xs text-dms-text-secondary text-dms-text-disabled ml-2">
                    (cannot change)
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading || isSubmitting}
            className="border-dms-border text-dms-text-strong"
          >
            {t("common.cancel", "Cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!isChanged || loading || isSubmitting}
            className="bg-dms-accent hover:bg-dms-accent-hover text-white bg-dms-accent hover:bg-dms-accent-hover min-w-[100px]"
          >
            {isSubmitting || loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("common.updating", "Updating...")}
              </>
            ) : (
              t("common.update", "Update")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
