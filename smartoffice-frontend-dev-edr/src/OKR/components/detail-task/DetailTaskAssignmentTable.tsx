import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Users,
  Target,
  CheckCircle,
  XCircle,
  Clock,
  UserPlus,
  UserMinus,
} from "lucide-react";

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
import { Badge } from "@/shared/common/ui/badge";
import { Skeleton } from "@/shared/common/ui/skeleton";
import { toast } from "sonner";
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
  status: "active" | "inactive" | "completed";
}

interface DetailTaskAssignmentTableProps {
  yearId?: string;
  selectedOrganizationId: string;
  selectedUnitId: string;
  selectedDepartmentId: string;
  selectedDepartments: string[];
  searchQuery: string;
}

export const DetailTaskAssignmentTable = ({
  yearId,
  selectedOrganizationId,
  selectedUnitId,
  selectedDepartmentId,
  selectedDepartments,
  searchQuery,
}: DetailTaskAssignmentTableProps) => {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<DetailTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [assigningTask, setAssigningTask] = useState<string | null>(null);
  const [unassigningTask, setUnassigningTask] = useState<string | null>(null);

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
            status: "active",
          },
          {
            id: "2",
            name: "Digital Transformation Initiative",
            description:
              "Implement digital solutions to streamline business processes",
            majorTask: "Technology Modernization",
            weight: 30,
            weightFromPlanYear: 100,
            assignedDepartments: [{ id: "dept3", name: "IT Department" }],
            status: "active",
          },
          {
            id: "3",
            name: "Employee Development Program",
            description:
              "Enhance employee skills and career development opportunities",
            majorTask: "Human Resource Development",
            weight: 20,
            weightFromPlanYear: 100,
            assignedDepartments: [],
            status: "inactive",
          },
          {
            id: "4",
            name: "Market Expansion Strategy",
            description: "Develop and execute plans for entering new markets",
            majorTask: "Business Growth",
            weight: 35,
            weightFromPlanYear: 100,
            assignedDepartments: [
              { id: "dept6", name: "Marketing" },
              { id: "dept7", name: "Business Development" },
            ],
            status: "completed",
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

  const handleAssignTask = async (taskId: string) => {
    if (selectedDepartments.length === 0) {
      toast.error(
        t(
          "detailTask.selectDepartmentsFirst",
          "Please select departments first"
        )
      );
      return;
    }

    setAssigningTask(taskId);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update the task with new assignments
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            const newDepartments = selectedDepartments.map((deptId) => ({
              id: deptId,
              name: `Department ${deptId}`, // In real app, get actual department name
            }));

            return {
              ...task,
              assignedDepartments: [
                ...task.assignedDepartments,
                ...newDepartments,
              ],
            };
          }
          return task;
        })
      );

      toast.success(
        t("detailTask.taskAssignedSuccess", "Task assigned successfully")
      );
    } catch (error) {
      console.error("Error assigning task:", error);
      toast.error(t("detailTask.assignError", "Failed to assign task"));
    } finally {
      setAssigningTask(null);
    }
  };

  const handleUnassignTask = async (taskId: string, departmentId: string) => {
    setUnassigningTask(taskId);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Remove the department from task assignments
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            return {
              ...task,
              assignedDepartments: task.assignedDepartments.filter(
                (dept) => dept.id !== departmentId
              ),
            };
          }
          return task;
        })
      );

      toast.success(
        t("detailTask.taskUnassignedSuccess", "Task unassigned successfully")
      );
    } catch (error) {
      console.error("Error unassigning task:", error);
      toast.error(t("detailTask.unassignError", "Failed to unassign task"));
    } finally {
      setUnassigningTask(null);
    }
  };

  // Filter tasks based on search query
  const filteredTasks = tasks.filter(
    (task) =>
      task.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.majorTask.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const isTaskAssignedToSelectedDepartments = (task: DetailTask) => {
    return selectedDepartments.some((deptId) =>
      task.assignedDepartments.some((assigned) => assigned.id === deptId)
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            {t("detailTask.taskAssignments", "Task Assignments")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            {t("detailTask.taskAssignments", "Task Assignments")}
          </CardTitle>
          <div className="text-sm text-gray-500">
            {filteredTasks.length} {t("detailTask.tasks", "tasks")}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!selectedOrganizationId ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("detailTask.selectOrganization", "Select an Organization")}
            </h3>
            <p className="text-gray-500">
              {t(
                "detailTask.selectOrganizationDescription",
                "Choose an organization from the left panel to view and manage task assignments."
              )}
            </p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              {searchQuery
                ? t(
                    "detailTask.noSearchResults",
                    "No tasks match your search criteria"
                  )
                : t("detailTask.noTasks", "No detail tasks found")}
            </div>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">
                    {t("detailTask.name", "Task Name")}
                  </TableHead>
                  <TableHead>
                    {t("detailTask.majorTask", "Major Task")}
                  </TableHead>
                  <TableHead className="w-[100px]">
                    {t("detailTask.weight", "Weight")}
                  </TableHead>
                  <TableHead>
                    {t(
                      "detailTask.assignedDepartments",
                      "Assigned Departments"
                    )}
                  </TableHead>
                  <TableHead className="w-[100px]">
                    {t("common.status", "Status")}
                  </TableHead>
                  <TableHead className="w-[150px]">
                    {t("common.actions", "Actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">
                          {task.name}
                        </div>
                        <div className="text-sm text-gray-500 line-clamp-1">
                          {task.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-gray-700">
                        {task.majorTask}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-primary-600">
                        {task.weight}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {task.assignedDepartments.length === 0 ? (
                          <Badge variant="outline" className="text-gray-500">
                            {t("detailTask.notAssigned", "Not Assigned")}
                          </Badge>
                        ) : (
                          <>
                            {task.assignedDepartments
                              .slice(0, 2)
                              .map((dept) => (
                                <Badge
                                  key={dept.id}
                                  variant="secondary"
                                  className="text-xs bg-orange-100 text-orange-800 flex items-center gap-1"
                                >
                                  {dept.name}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-3 w-3 p-0 hover:bg-red-200"
                                    onClick={() =>
                                      handleUnassignTask(task.id, dept.id)
                                    }
                                    disabled={unassigningTask === task.id}
                                  >
                                    <XCircle className="h-2 w-2" />
                                  </Button>
                                </Badge>
                              ))}
                            {task.assignedDepartments.length > 2 && (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-gray-100 text-gray-600"
                              >
                                +{task.assignedDepartments.length - 2}
                              </Badge>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(task.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {selectedDepartments.length > 0 &&
                          !isTaskAssignedToSelectedDepartments(task) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAssignTask(task.id)}
                              disabled={assigningTask === task.id}
                              className="flex items-center gap-1"
                            >
                              <UserPlus className="h-3 w-3" />
                              {assigningTask === task.id
                                ? t("detailTask.assigning", "Assigning...")
                                : t("detailTask.assign", "Assign")}
                            </Button>
                          )}

                        {task.assignedDepartments.length > 0 && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-1 text-red-600 hover:text-red-700"
                              >
                                <UserMinus className="h-3 w-3" />
                                {t("detailTask.unassignAll", "Unassign All")}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {t(
                                    "detailTask.confirmUnassignAll",
                                    "Unassign All Departments"
                                  )}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t(
                                    "detailTask.unassignAllConfirmation",
                                    "Are you sure you want to unassign this task from all departments? This action cannot be undone."
                                  )}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {t("common.cancel", "Cancel")}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    task.assignedDepartments.forEach((dept) => {
                                      handleUnassignTask(task.id, dept.id);
                                    });
                                  }}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  {t("detailTask.unassignAll", "Unassign All")}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
