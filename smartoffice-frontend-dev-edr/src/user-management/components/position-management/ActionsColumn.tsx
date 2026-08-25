import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/common/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/shared/common/ui/alert-dialog";
import { usePositionTypes } from "@/user-management/hooks/usePositionTypes";
import { PositionTypeDto } from "@/user-management/dto/positions/positionType";
import { t } from "i18next";

type ActionsColumnProps = {
  row: PositionTypeDto;
};

const ActionsColumn: React.FC<ActionsColumnProps> = ({ row }) => {
  const navigate = useNavigate();
  const [openDialog, setOpenDialog] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { deletePositionType } = usePositionTypes({ id: "" });

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setOpenDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    await deletePositionType.mutateAsync(deletingId);
    setOpenDialog(false);
    setDeletingId(null);
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          navigate(`/user-management/position-management/edit/${row.id}`)
        }
      >
        {t("common.Edit")}
      </Button>

      <AlertDialog open={openDialog} onOpenChange={setOpenDialog}>
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            onClick={() => handleDeleteClick(row.id)}
          >
            {t("userRecord.Delete")}
          </Button>
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("contentManagement.delMsg")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("contentManagement.delMsg2")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setOpenDialog(false);
                setDeletingId(null);
              }}
            >
              {t("common.Cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deletePositionType.isPending}
            >
              {deletePositionType.isPending
                ? t("organization.deleting")
                : t("organization.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ActionsColumn;
