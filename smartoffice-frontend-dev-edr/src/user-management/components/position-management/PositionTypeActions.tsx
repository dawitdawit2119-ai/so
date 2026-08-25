import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PositionTypeDto } from "@/user-management/dto/positions/positionType";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
} from "@/shared/common/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/common/ui/alert-dialog";

import { Button } from "@/shared/common/ui/button";
import { MoreVertical, Edit, Eye, Trash2, Pencil } from "lucide-react";
import { t } from "i18next";
import PositionTypeMigrationModal from "./PostionTypeMigration";
import { CreatePositionForm } from "./CreatePositionForm";
import { toast } from "sonner";
import { useLocalizedName } from "@/shared/common/localizedName";
import { positionTypeService } from "@/user-management/services/api/positionTypesService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { usePositionTypeConfiguration } from "@/user-management/hooks/usePostionType";
import { Switch } from "@/shared/common/ui/switch";
import { PositionTypeConfigurationDto } from "@/user-management/services/api/positionTypeConfigurationService";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";

interface PositionTypeResponse {
  items: PositionTypeDto[];
  count: number;
}

type ActionsCellProps = {
  row: PositionTypeDto | PositionTypeConfigurationDto;
  globalPositionTypes?: PositionTypeResponse;
  onDelete?: () => void | Promise<void>;
  onEdit?: () => void | Promise<void>;
  onToggle?: (
    positionTypeId: string,
    checked: boolean,
    field: "canReceiveRecord" | "canAssignRecord" | "canCreateBankRecord",
  ) => void | Promise<void>;
  isGlobal?: boolean; // true when viewing "All" units — hide toggle
};

const PositionTypeActionsCell: React.FC<ActionsCellProps> = ({
  row,
  globalPositionTypes,
  onDelete,
  onEdit,
  onToggle,
  isGlobal = false,
}) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showMigrateDialog, setShowMigrateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const localizedName = useLocalizedName();
  const { handleError } = useErrorHandler(t);
  const queryClient = useQueryClient();
  // Use row.id as the positionTypeId for the configuration lookup

  const {
    configurations,
    isLoadingConfigurations,
    updateConfiguration,
    isUpdatingConfiguration,
  } = usePositionTypeConfiguration(
    row?.id ?? null, // 👈 pass row.id as unitId
  );

  const configItem = configurations[0];
  const isCanReceiveRecord = configItem?.canReceiveRecord ?? false;
  const isCanAssignRecord = configItem?.canAssignRecord ?? false;
  const isCanCreateBankRecord = configItem?.canCreateBankRecord ?? false;

  const invalidateConfig = () => {
    queryClient.invalidateQueries({
      queryKey: ["positionTypeConfigurations", row.id],
    });
    queryClient.invalidateQueries({
      queryKey: ["positionTypeConfiguration", row.id],
    });
  };

  // Create position type options from globalPositionTypes - only those WITHOUT unitId
  const positionTypeOptions =
    globalPositionTypes?.items
      .filter((item) => !item.unitId)
      .map((item) => ({
        label: localizedName(item.name),
        value: item.id,
      })) || [];

  // Only show migrate/delete actions if current row has a unitId
  const canBeModified = !!row.unitId;

  const handleView = () => {
    navigate(`/user-management/position-management/edit/${row.id}`);
  };

  const handleMigrate = (e: Event) => {
    e.preventDefault();
    setDropdownOpen(false);
    setShowMigrateDialog(true);
  };

  const handleEdit = (e: Event) => {
    e.preventDefault();
    setDropdownOpen(false);
    setShowEditDialog(true);
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await positionTypeService.delete(row.id);
      toast.success(t("common.DeletedSuccessfully"));
      setShowDeleteDialog(false);
      if (onDelete) {
        await onDelete();
      }
    } catch (error) {
      handleError(error);
      toast.error(t("common.FailedToDelete"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleChange = async (checked: boolean) => {
    if (isGlobal) return;
    try {
      if (configItem?.id) {
        await updateConfiguration({
          id: configItem.id,
          payload: {
            organizationId: configItem.organizationId,
            positionTypeId: configItem.positionTypeId,
            timeframe: configItem.timeframe,
            canReceiveRecord: checked,
          },
        });
      } else {
        await onToggle?.(row.id, checked, "canReceiveRecord");
      }
      toast.success(t("incomingRecord.UpdatedSuccessfully"));
      invalidateConfig();
    } catch (error) {
      handleError(error);
      toast.error(t("incomingRecord.FailedToUpdate"));
    }
  };

  const handleAssignToggleChange = async (checked: boolean) => {
    if (isGlobal) return;
    try {
      if (configItem?.id) {
        await updateConfiguration({
          id: configItem.id,
          payload: {
            organizationId: configItem.organizationId,
            positionTypeId: configItem.positionTypeId,
            timeframe: configItem.timeframe,
            canAssignRecord: checked,
          },
        });
      } else {
        await onToggle?.(row.id, checked, "canAssignRecord");
      }
      toast.success(t("incomingRecord.UpdatedSuccessfully"));
      invalidateConfig();
    } catch (error) {
      handleError(error);
      toast.error(t("incomingRecord.FailedToUpdate"));
    }
  };

  const handleCreateBankRecordToggleChange = async (checked: boolean) => {
    if (isGlobal) return;
    try {
      if (configItem?.id) {
        await updateConfiguration({
          id: configItem.id,
          payload: {
            organizationId: configItem.organizationId,
            positionTypeId: configItem.positionTypeId,
            timeframe: configItem.timeframe,
            canCreateBankRecord: checked,
          },
        });
      } else {
        await onToggle?.(row.id, checked, "canCreateBankRecord");
      }
      toast.success(t("incomingRecord.UpdatedSuccessfully"));
      invalidateConfig();
    } catch (error) {
      handleError(error);
      toast.error(t("incomingRecord.FailedToUpdate"));
    }
  };
  const rowName = "name" in row ? row.name : { am: "", en: "" };
  const isPositionType = "name" in row && "key" in row;

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreVertical className="h-4 w-4" />
            <span className="sr-only">Open actions menu</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          onInteractOutside={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest('[role="dialog"]')) {
              setDropdownOpen(false);
            }
          }}>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          {canBeModified && (
            <DropdownMenuItem
              onSelect={handleMigrate}
              className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
              <Edit className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
              <span> {t("common.Migrate")}</span>
            </DropdownMenuItem>
          )}

          {canBeModified && isPositionType && (
            <DropdownMenuItem
              onSelect={handleEdit}
              className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
              <Pencil className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
              <span>{t("common.Edit")}</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onSelect={handleView}
            className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
            <Eye className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
            <span>{t("common.View")}</span>
          </DropdownMenuItem>

          {canBeModified && (
            <DropdownMenuItem
              onSelect={() => {
                setDropdownOpen(false);
                setShowDeleteDialog(true);
              }}
              className="cursor-pointer hover:!text-red-500 !bg-transparent !transition-colors duration-200">
              <Trash2 className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
              <span>{t("common.Delete")}</span>
            </DropdownMenuItem>
          )}

          {/* Toggle moved here from ToggleCell */}
          {!isGlobal && (
            <div className="px-2 py-2 border-t mt-1">
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  {t("contentManagement.CanReceiveRecord")}
                </span>
                <Switch
                  checked={isCanReceiveRecord}
                  disabled={isLoadingConfigurations || isUpdatingConfiguration}
                  onCheckedChange={handleToggleChange}
                />
              </div>
            </div>
          )}
          {!isGlobal && (
            <div className="px-2 py-2 border-t mt-1">
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  {t("contentManagement.CanAssignRecord")}
                </span>
                <Switch
                  checked={isCanAssignRecord}
                  disabled={isLoadingConfigurations || isUpdatingConfiguration}
                  onCheckedChange={handleAssignToggleChange}
                />
              </div>
            </div>
          )}
          {!isGlobal && (
            <div className="px-2 py-2 border-t mt-1">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm">
                  {t("contentManagement.CanCreateBankRecord")}
                </span>
                <Switch
                  checked={isCanCreateBankRecord}
                  disabled={isLoadingConfigurations || isUpdatingConfiguration}
                  onCheckedChange={handleCreateBankRecordToggleChange}
                />
              </div>
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {showMigrateDialog && (
        <PositionTypeMigrationModal
          isOpen={showMigrateDialog}
          onClose={() => {
            setShowMigrateDialog(false);
          }}
          toId={row.id}
          toName={localizedName(rowName)}
          positionTypeOptions={positionTypeOptions}
        />
      )}

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-6">
          <DialogHeader className="pb-4">
            <DialogTitle>{t("common.Edit")}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-2 min-h-0">
            {isPositionType && showEditDialog && (
              <CreatePositionForm
                key={row.id + "-edit"}
                mode="edit"
                positionTypeId={row.id}
                initialValues={{
                  nameAm: row.name.am,
                  nameEn: row.name.en,
                  unitId: row.unitId,
                  key: row.key,
                }}
                onSuccess={async () => {
                  setShowEditDialog(false);
                  if (onEdit) {
                    await onEdit();
                  }
                }}
                onCancel={() => setShowEditDialog(false)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("common.ConfirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("common.DeleteConfirmationMessage", {
                defaultValue: `Are you sure you want to delete "${localizedName(rowName)}"? This action cannot be undone.`,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-500 hover:bg-red-600">
              {isDeleting ? t("common.Deleting") : t("common.Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PositionTypeActionsCell;
