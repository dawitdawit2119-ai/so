import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Edit,
  Trash2,
  Users,
  Target,
  Weight,
  Search,
  Filter,
  MoreVertical,
} from "lucide-react";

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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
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
  AlertDialogTrigger,
} from "@/shared/common/ui/alert-dialog";
import { Skeleton } from "@/shared/common/ui/skeleton";
import { toast } from "sonner";

interface DetailTask {
  id: string;
  name: string;
  description: string;
  majorTask: string;
  weight: number;
  weightFromPlanYear: number;
  assignedDepartments: Array<{
    id: string;
    name: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface DetailTaskListProps {
  yearId?: string;
  onEdit: (task: DetailTask) => void;
}

export const DetailTaskList = ({ yearId, onEdit }: DetailTaskListProps) => {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<DetailTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Mock data - replace with actual API call
  useEffect(() => {
    const fetchTasks = async () => {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Mock data
        const mockTasks: DetailTask[] = [
          {
            id: "1",
            name: "Customer Service Excellence",
            description:
              "Improve customer satisfaction and service quality across all touchpoints",
            majorTask: "Service Quality Improvement",
            weight: 25,
            weightFromPlanYear: 100,
            assignedDepartments: [
              { id: "dept1", name: "Customer Service" },
              { id: "dept2", name: "Sales" },
            ],
            createdAt: "2024-01-15T10:00:00Z",
            updatedAt: "2024-01-20T14:30:00Z",
          },
          {
            id: "2",
            name: "Digital Transformation Initiative",
            description:
              "Implement digital solutions to streamline business processes",
            majorTask: "Technology Modernization",
            weight: 30,
            weightFromPlanYear: 100,
            assignedDepartments: [
              { id: "dept3", name: "IT Department" },
              { id: "dept4", name: "Operations" },
            ],
            createdAt: "2024-01-10T09:00:00Z",
            updatedAt: "2024-01-18T16:45:00Z",
          },
          {
            id: "3",
            name: "Employee Development Program",
            description:
              "Enhance employee skills and career development opportunities",
            majorTask: "Human Resource Development",
            weight: 20,
            weightFromPlanYear: 100,
            assignedDepartments: [{ id: "dept5", name: "Human Resources" }],
            createdAt: "2024-01-12T11:30:00Z",
            updatedAt: "2024-01-22T13:15:00Z",
          },
        ];

        setTasks(mockTasks);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        toast.error(t("detailTask.fetchError", "Failed to fetch detail tasks"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, [yearId, t]);

  const handleDelete = async (taskId: string) => {
    setIsDeleting(taskId);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setTasks((prev) => prev.filter((task) => task.id !== taskId));
      toast.success(t("detailTask.deleteSuccess", "Task deleted successfully"));
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error(t("detailTask.deleteError", "Failed to delete task"));
    } finally {
      setIsDeleting(null);
    }
  };

  // Filter tasks based on search query
  const filteredTasks = tasks.filter(
    (task) =>
      task.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.majorTask.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="w-full">
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder={t("detailTask.searchTasks", "Search tasks...")}
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          {t("common.filter", "Filter")}
        </Button>
      </div>

      {/* Tasks Grid */}
      {filteredTasks.length === 0 ? (
        <Card className="w-full">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Target className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("detailTask.noTasks", "No detail tasks found")}
            </h3>
            <p className="text-gray-500 text-center">
              {searchQuery
                ? t(
                    "detailTask.noSearchResults",
                    "No tasks match your search criteria"
                  )
                : t(
                    "detailTask.createFirstTask",
                    "Create your first detail task to get started"
                  )}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <Card key={task.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                      {task.name}
                    </CardTitle>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {task.description}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(task)}>
                        <Edit className="h-4 w-4 mr-2" />
                        {t("common.edit", "Edit")}
                      </DropdownMenuItem>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onSelect={(e) => e.preventDefault()}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("common.delete", "Delete")}
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              {t("detailTask.confirmDelete", "Delete Task")}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              {t(
                                "detailTask.deleteConfirmation",
                                "Are you sure you want to delete this task? This action cannot be undone."
                              )}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>
                              {t("common.cancel", "Cancel")}
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(task.id)}
                              disabled={isDeleting === task.id}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              {isDeleting === task.id
                                ? t("common.deleting", "Deleting...")
                                : t("common.delete", "Delete")}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Major Task */}
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {task.majorTask}
                  </span>
                </div>

                {/* Weights */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Weight className="h-4 w-4 text-primary-600" />
                    <div>
                      <p className="text-xs text-gray-500">
                        {t("detailTask.weight", "Weight")}
                      </p>
                      <p className="text-sm font-semibold">{task.weight}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Weight className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-xs text-gray-500">
                        {t("detailTask.planYearWeight", "Plan Year")}
                      </p>
                      <p className="text-sm font-semibold">
                        {task.weightFromPlanYear}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Assigned Departments */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-orange-600" />
                    <span className="text-xs text-gray-500">
                      {t(
                        "detailTask.assignedDepartments",
                        "Assigned Departments"
                      )}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {task.assignedDepartments.map((dept) => (
                      <Badge
                        key={dept.id}
                        variant="secondary"
                        className="text-xs bg-orange-100 text-orange-800"
                      >
                        {dept.name}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Timestamps */}
                <div className="text-xs text-gray-500 pt-2 border-t">
                  <p>
                    {t("common.created", "Created")}:{" "}
                    {new Date(task.createdAt).toLocaleDateString()}
                  </p>
                  <p>
                    {t("common.updated", "Updated")}:{" "}
                    {new Date(task.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
