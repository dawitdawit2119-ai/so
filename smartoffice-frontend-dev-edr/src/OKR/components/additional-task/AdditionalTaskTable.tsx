import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Edit, Trash2, Search, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/common/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Badge } from "@/shared/common/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/common/ui/alert-dialog";
import { Skeleton } from "@/shared/common/ui/skeleton";
import {
  useAdditionalTasksByPlanYear,
  useDeleteAdditionalTask,
} from "../../hooks/useAdditionalTasks";
import { AdditionalTask } from "../../services/api/additionalTaskService";
import { useAuth } from "@/shared/context/AuthContext";
import { getSelectedPositionType } from "@/performance-management/utils/positionTypeUtils";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";

const getLocalizedName = (
  name: { am: string; en: string } | undefined,
  language: string = "en",
) => {
  if (!name) return "";
  return language === "am" ? name.am : name.en;
};

interface AdditionalTaskTableProps {
  yearId: string;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
}

export const AdditionalTaskTable = ({
  yearId,
  canCreate = false,
  canUpdate = false,
  canDelete = false,
}: AdditionalTaskTableProps) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, selectedPositionId } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const currentLanguage = i18n.language;

  const positionType = getSelectedPositionType(user, selectedPositionId);
  const isCreatorRole =
    positionType === EPositionTypeKey.TEAM_LEADER ||
    positionType === EPositionTypeKey.DIRECTOR;

  const { data, isLoading } = useAdditionalTasksByPlanYear(yearId, {
    mine: !isCreatorRole,
  });
  const deleteMutation = useDeleteAdditionalTask();

  const tasks = data?.items || [];
  const filteredTasks = tasks.filter((task) => {
    const q = searchQuery.toLowerCase();
    return (
      getLocalizedName(task.name, "en").toLowerCase().includes(q) ||
      getLocalizedName(task.name, "am").toLowerCase().includes(q) ||
      getLocalizedName(task.description, "en").toLowerCase().includes(q)
    );
  });

  const handleEdit = (task: AdditionalTask) => {
    navigate(`/objective-management/${yearId}/additional-tasks/${task.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>
          {t("additionalTask.title", "Additional Tasks")}
        </CardTitle>
        {canCreate && (
          <Button
            onClick={() =>
              navigate(`/objective-management/${yearId}/additional-tasks/new`)
            }
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t("additionalTask.createNew", "Create Additional Task")}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder={t("common.search", "Search...")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {filteredTasks.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            {t("additionalTask.noTasks", "No additional tasks found.")}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.name", "Name")}</TableHead>
                <TableHead>{t("common.description", "Description")}</TableHead>
                <TableHead>{t("common.weight", "Weight")}</TableHead>
                <TableHead>{t("additionalTask.timeSpan", "Time Span")}</TableHead>
                <TableHead>{t("common.participants", "Participants")}</TableHead>
                <TableHead className="text-right">
                  {t("common.actions", "Actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">
                    {getLocalizedName(task.name, currentLanguage)}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {getLocalizedName(task.description, currentLanguage)}
                  </TableCell>
                  <TableCell>{task.weight}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{task.timeSpan}</Badge>
                  </TableCell>
                  <TableCell>{task.participants?.length ?? 0}</TableCell>
                  <TableCell className="text-right space-x-2">
                    {canUpdate && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(task)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              {t("additionalTask.deleteConfirmTitle", "Delete task?")}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              {t(
                                "additionalTask.deleteConfirmDescription",
                                "This action cannot be undone.",
                              )}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>
                              {t("common.cancel", "Cancel")}
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(task.id)}
                            >
                              {t("common.delete", "Delete")}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
