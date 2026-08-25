import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Checkbox } from "@/shared/common/ui/checkbox";
import { Label } from "@/shared/common/ui/label";
import { Input } from "@/shared/common/ui/input";
import {
  Search,
  Loader2,
  Target,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { useToast } from "@/shared/common/ui/use-toast";
import { useTranslation } from "react-i18next";
import { ScrollArea } from "@/shared/common/ui/scroll-area";
import { Badge } from "@/shared/common/ui/badge";

interface AssignDetailTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  departmentId: string;
  departmentName: string;
  yearId: string;
}

interface DetailTask {
  id: string;
  name: string;
  description: string;
  majorTask: string;
  weight: number;
  weightFromPlanYear: number;
  status: "active" | "inactive" | "completed";
  assignedDepartments: Array<{
    id: string;
    name: string;
  }>;
}

export const AssignDetailTaskDialog = ({
  isOpen,
  onClose,
  departmentId,
  departmentName,
  yearId,
}: AssignDetailTaskDialogProps) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [tasks, setTasks] = useState<DetailTask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [alreadyAssignedTaskIds, setAlreadyAssignedTaskIds] = useState<
    string[]
  >([]);

  // Fetch detail tasks when dialog opens
  const fetchDetailTasks = useCallback(async () => {
    if (!isOpen || !yearId) return;

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock data - replace with actual API call
      const mockTasks: DetailTask[] = [
        {
          id: "1",
          name: "Customer Service Excellence",
          description:
            "Improve customer satisfaction and service quality across all touchpoints",
          majorTask: "Service Quality Improvement",
          weight: 25,
          weightFromPlanYear: 100,
          status: "active",
          assignedDepartments: [
            { id: "dept1", name: "Customer Service" },
            { id: "dept2", name: "Sales" },
          ],
        },
        {
          id: "2",
          name: "Digital Transformation Initiative",
          description:
            "Implement digital solutions to streamline business processes",
          majorTask: "Technology Modernization",
          weight: 30,
          weightFromPlanYear: 100,
          status: "active",
          assignedDepartments: [{ id: "dept3", name: "IT Department" }],
        },
        {
          id: "3",
          name: "Employee Development Program",
          description:
            "Enhance employee skills and career development opportunities",
          majorTask: "Human Resource Development",
          weight: 20,
          weightFromPlanYear: 100,
          status: "inactive",
          assignedDepartments: [],
        },
        {
          id: "4",
          name: "Market Expansion Strategy",
          description: "Develop and execute plans for entering new markets",
          majorTask: "Business Growth",
          weight: 35,
          weightFromPlanYear: 100,
          status: "completed",
          assignedDepartments: [
            { id: "dept6", name: "Marketing" },
            { id: "dept7", name: "Business Development" },
          ],
        },
        {
          id: "5",
          name: "Quality Assurance Program",
          description: "Implement comprehensive quality control measures",
          majorTask: "Quality Management",
          weight: 15,
          weightFromPlanYear: 100,
          status: "active",
          assignedDepartments: [],
        },
      ];

      setTasks(mockTasks);

      // Check which tasks are already assigned to this department
      const assignedTaskIds = mockTasks
        .filter((task) =>
          task.assignedDepartments.some((dept) => dept.id === departmentId)
        )
        .map((task) => task.id);

      setAlreadyAssignedTaskIds(assignedTaskIds);
      setSelectedTaskIds(assignedTaskIds);
    } catch (error) {
      console.error("Failed to fetch detail tasks:", error);
      toast({
        title: t("common.error", "Error"),
        description: t("detailTask.fetchError", "Failed to fetch detail tasks"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [isOpen, yearId, departmentId, toast]);

  useEffect(() => {
    fetchDetailTasks();
  }, [fetchDetailTasks]);

  const handleToggleTask = (taskId: string) => {
    setSelectedTaskIds((prev) => {
      if (prev.includes(taskId)) {
        return prev.filter((id) => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
  };

  const handleSave = async () => {
    // Filter out already assigned tasks to get only new assignments
    const newTaskIds = selectedTaskIds.filter(
      (id) => !alreadyAssignedTaskIds.includes(id)
    );

    // Get tasks that were unassigned (were assigned but now not selected)
    const unassignedTaskIds = alreadyAssignedTaskIds.filter(
      (id) => !selectedTaskIds.includes(id)
    );

    if (newTaskIds.length === 0 && unassignedTaskIds.length === 0) {
      toast({
        title: t("detailTask.noChanges", "No Changes"),
        description: t("detailTask.noChangesToSave", "No changes to save"),
        variant: "default",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Simulate API call for assignments/unassignments
      await new Promise((resolve) => setTimeout(resolve, 1500));

      let message = "";
      if (newTaskIds.length > 0 && unassignedTaskIds.length > 0) {
        message = `${newTaskIds.length} task(s) assigned and ${unassignedTaskIds.length} task(s) unassigned from ${departmentName}`;
      } else if (newTaskIds.length > 0) {
        message = `${newTaskIds.length} task(s) assigned to ${departmentName} successfully`;
      } else if (unassignedTaskIds.length > 0) {
        message = `${unassignedTaskIds.length} task(s) unassigned from ${departmentName} successfully`;
      }

      toast({
        title: t("common.success", "Success"),
        description: message,
        variant: "default",
      });

      onClose();
    } catch (error: unknown) {
      console.error("Failed to assign/unassign tasks:", error);
      const errorMessage =
        (
          error as {
            response?: { data?: { message?: string } };
            message?: string;
          }
        ).response?.data?.message ||
        (error as { message?: string }).message ||
        "Failed to assign/unassign tasks";
      toast({
        title: t("common.error", "Error"),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearSelection = () => {
    setSelectedTaskIds([]);
  };

  const getStatusBadge = (status: DetailTask["status"]) => {
    const statusConfig = {
      active: {
        color: "bg-green-100 text-green-800",
        label: t("common.active", "Active"),
        icon: CheckCircle,
      },
      inactive: {
        color: "bg-gray-100 text-gray-800",
        label: t("common.inactive", "Inactive"),
        icon: XCircle,
      },
      completed: {
        color: "bg-blue-100 text-blue-800",
        label: t("common.completed", "Completed"),
        icon: Clock,
      },
    };

    const config = statusConfig[status];
    const IconComponent = config.icon;

    return (
      <Badge className={`${config.color} border-0 flex items-center gap-1`}>
        <IconComponent className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  // Filter tasks based on search
  const filteredTasks = tasks.filter((task) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      task.name.toLowerCase().includes(searchLower) ||
      task.description.toLowerCase().includes(searchLower) ||
      task.majorTask.toLowerCase().includes(searchLower)
    );
  });

  const renderTask = (task: DetailTask) => {
    const isAlreadyAssigned = alreadyAssignedTaskIds.includes(task.id);
    const isSelected = selectedTaskIds.includes(task.id);

    return (
      <div
        key={task.id}
        className={`flex items-start gap-3 p-4 rounded-lg border transition-colors ${
          isSelected
            ? "border-purple-500 bg-purple-50"
            : "border-gray-200 hover:bg-gray-50"
        }`}
      >
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => handleToggleTask(task.id)}
          id={`task-${task.id}`}
          className="mt-1"
        />
        <Target className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />
        <div
          className="flex-1 cursor-pointer"
          onClick={() => handleToggleTask(task.id)}
        >
          <Label htmlFor={`task-${task.id}`} className="cursor-pointer block">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="font-medium text-gray-900 mb-1">
                  {task.name}
                  {isAlreadyAssigned && (
                    <span className="ml-2 text-xs text-purple-600 font-normal">
                      {t("detailTask.currentlyAssigned", "(Currently Assigned)")}
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {task.description}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>{t("detailTask.majorTask", "Major Task")}: {task.majorTask}</span>
                  <span>•</span>
                  <span>{t("detailTask.weight", "Weight")}: {task.weight}%</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                {getStatusBadge(task.status)}
                {task.assignedDepartments.length > 0 && (
                  <span className="text-xs text-gray-500">
                    {task.assignedDepartments.length} {t("detailTask.deptCount", "dept(s)")}
                  </span>
                )}
              </div>
            </div>
          </Label>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            {t("detailTask.assignDetailTasks", "Assign Detail Tasks")}
          </DialogTitle>
          <DialogDescription>
            {t(
              "detailTask.assignDetailTasksDescription",
              `Select detail tasks to assign to department: ${departmentName}`
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col min-h-0 gap-4">
          {/* Search */}
          <div className="relative shrink-0">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder={t("detailTask.searchDetailTasks", "Search detail tasks...")}
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Tasks List */}
          <ScrollArea className="flex-1 border rounded-md p-2 min-h-0">
            <div className="max-h-[400px]">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {searchQuery
                    ? t("detailTask.noTasksMatchSearch", "No tasks match your search")
                    : t("detailTask.noDetailTasksFound", "No detail tasks found")}
                </div>
              ) : (
                <div className="space-y-3 pr-3">
                  {filteredTasks.map((task) => renderTask(task))}
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Selected tasks info */}
          <div className="flex items-center justify-between text-sm shrink-0">
            <div className="text-gray-600">
              {selectedTaskIds.length > 0
                ? `${selectedTaskIds.length} ${t("detailTask.tasksSelected", "task(s) selected")}`
                : t("detailTask.noTasksSelected", "No tasks selected")}
            </div>
            {selectedTaskIds.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearSelection}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                {t("detailTask.clearSelection", "Clear Selection")}
              </Button>
            )}
          </div>
        </div>

        <DialogFooter className="shrink-0">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            {t("common.cancel", "Cancel")}
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t("common.saving", "Saving...")}
              </>
            ) : (
              t("detailTask.assignTasks", "Assign Tasks")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
