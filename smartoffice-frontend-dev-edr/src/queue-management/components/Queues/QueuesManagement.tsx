import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { useQueueMutations } from "@/queue-management/hooks/useQueue";
import {
  getQueuesByUnit,
  deleteQueue,
} from "@/queue-management/services/api/queueService";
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
import { Badge } from "@/shared/common/ui/badge";
import { Button } from "@/shared/common/ui/button";
import { useLocalizedName } from "@/shared/common/localizedName";
import { Queue, CreateQueueDto } from "@/queue-management/types/queueTypes";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnitContext } from "@/shared/context/UnitContext";
import { getServiceList } from "@/performance-management/services/api/performanceService";
import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import { toast } from "sonner";
import { Pencil, Trash2, AlertTriangle } from "lucide-react";
import performanceInstance from "@/shared/services/performanceInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";

interface QueueFormValues {
  customerNameEn: string;
  customerNameAm: string;
  customerPhone: string;
  serviceId: string;
  date: string;
}

interface QueuesManagementProps {
  unitId?: string;
}

export const QueuesManagement: React.FC<QueuesManagementProps> = ({
  unitId: propUnitId,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [queueToDelete, setQueueToDelete] = useState<string | null>(null);
  const localizedName = useLocalizedName();

  const { user } = useAuth();
  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const unitContext = useUnitContext();
  const unitsQuery = unitContext?.getList(organizationId!, {
    take: 300,
    skip: 0,
  });

  const unitId = propUnitId || unitsQuery?.data?.data?.items?.[0]?.id;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["queues-list", unitId],
    queryFn: async () => {
      const response = await getQueuesByUnit(unitId!);
      return response.data;
    },
    enabled: !!unitId,
  });

  const { create: createMutation } = useQueueMutations();
  const queryClient = useQueryClient();
  const [editingQueue, setEditingQueue] = useState<Queue | null>(null);

  const { data: serviceList } = useQuery({
    queryKey: ["services-list", organizationId],
    queryFn: async () => {
      const response = await getServiceList(organizationId!);
      return response.data;
    },
    enabled: !!organizationId,
  });

  const form = useForm<QueueFormValues>({
    defaultValues: {
      customerNameEn: "",
      customerNameAm: "",
      customerPhone: "",
      serviceId: "",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteQueue,
    onSuccess: () => {
      toast.success("Queue deleted successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Failed to delete queue", {
        description: error?.response?.data?.message || error.message,
      });
    },
  });

  const serviceOptions =
    serviceList?.items?.map((service: any) => ({
      label: localizedName(service.name),
      value: service.id,
    })) || [];

  const queueFormFields: FormField<QueueFormValues>[] = [
    {
      name: "customerNameEn",
      label: "Customer Name (English)",
      type: "text",
      placeholder: "Enter customer name",
      required: true,
      colSpan: 6,
    },
    {
      name: "customerNameAm",
      label: "Customer Name (Amharic)",
      type: "text",
      placeholder: "የደንበኛ ስም",
      colSpan: 6,
    },
    {
      name: "customerPhone",
      label: "Phone Number",
      type: "text",
      placeholder: "09...",
      required: true,
      colSpan: 6,
    },
    {
      name: "date",
      label: "Queue Date",
      type: "date",
      placeholder: "Select date",
      required: true,
      colSpan: 6,
    },
    {
      name: "serviceId",
      label: "Service",
      type: "select",
      options: serviceOptions,
      placeholder: unitId ? "Select service" : "Please select a Unit first",
      required: true,
      disabled: !unitId,
      colSpan: 12,
    },
  ];

  const updateMutation = useMutation({
    mutationFn: async (data: CreateQueueDto & { id: string }) => {
      const { id, ...updateData } = data;
      return performanceInstance.put(`/queues/${id}`, updateData, {
        headers: withHeaders(),
      });
    },
    onSuccess: () => {
      toast.success("Queue updated successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Failed to update queue", {
        description: error?.response?.data?.message || error.message,
      });
    },
  });

  const handleSubmit = async (values: QueueFormValues) => {
    if (editingQueue) {
      // Update existing queue with all required fields
      const updateData: CreateQueueDto & { id: string } = {
        id: editingQueue.id,
        customerName: {
          en: values.customerNameEn,
          am: values.customerNameAm || values.customerNameEn,
        },
        customerPhone: values.customerPhone,
        positionInQueue: editingQueue.positionInQueue,
        serviceId: values.serviceId,
        date: values.date,
        unitId: unitId!,
      };

      await updateMutation.mutateAsync(updateData);
      setEditingQueue(null);
    } else {
      // Create new queue
      const dto: CreateQueueDto = {
        customerName: {
          en: values.customerNameEn,
          am: values.customerNameAm || values.customerNameEn,
        },
        customerPhone: values.customerPhone,
        positionInQueue: (data?.items?.length || 0) + 1,
        serviceId: values.serviceId,
        date: values.date,
        unitId: unitId!,
      };

      await createMutation.mutateAsync(dto);
    }
    setIsFormOpen(false);
    form.reset();
    refetch();
  };

  const handleEdit = (queue: Queue) => {
    setEditingQueue(queue);
    form.setValue("customerNameEn", queue.customerName.en);
    form.setValue("customerNameAm", queue.customerName.am);
    form.setValue("customerPhone", queue.customerPhone);
    form.setValue("serviceId", queue.serviceId);
    form.setValue("date", queue.date);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setQueueToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (queueToDelete) {
      deleteMutation.mutate(queueToDelete);
      setDeleteDialogOpen(false);
      setQueueToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setQueueToDelete(null);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingQueue(null);
    form.reset();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!unitId) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-gray-600">
          No unit selected. Please select a unit to view queues.
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="ml-3 text-gray-600">Loading queues...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center text-red-600">
            Error loading queues: {(error as any)?.message || "Unknown error"}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Queue List
              <Badge variant="secondary" className="ml-3">
                {data?.count || 0} Total
              </Badge>
            </CardTitle>
          </div>
          <Button
            onClick={() => setIsFormOpen(true)}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            Add Queue
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Phone</TableHead>

                  <TableHead>Created At</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.items && data.items.length > 0 ? (
                  data.items.map((queue: Queue) => (
                    <TableRow key={queue.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {localizedName(queue.customerName)}
                          </div>
                          {queue.customerName.en !== queue.customerName.am && (
                            <div className="text-sm text-gray-500">
                              {queue.customerName.am}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{queue.customerPhone}</TableCell>

                      <TableCell>
                        <div className="text-sm">
                          <div>{formatDate(queue.createdAt)}</div>
                          <div className="text-gray-500">
                            {formatTime(queue.createdAt)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(queue)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(queue.id)}
                            disabled={deleteMutation.isPending}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-gray-500"
                    >
                      No queues found. Click "Add Queue" to create one.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteDialogOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md"
            >
              <Card className="bg-white shadow-2xl border-0 rounded-lg overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Delete Queue
                      </h3>
                      <p className="text-gray-600 mb-6">
                        Are you sure you want to delete this queue? This action
                        cannot be undone.
                      </p>
                      <div className="flex gap-3 justify-end">
                        <Button
                          variant="outline"
                          onClick={cancelDelete}
                          disabled={deleteMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={confirmDelete}
                          disabled={deleteMutation.isPending}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          {deleteMutation.isPending ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Queue Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl"
            >
              <Card className="bg-white shadow-2xl border-0 rounded-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-500 py-3 px-6">
                  <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                    {editingQueue ? "Edit Queue" : "Create New Queue"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <GenericForm<QueueFormValues>
                    form={form}
                    fields={queueFormFields}
                    onSubmit={handleSubmit}
                    onCancel={handleCloseForm}
                    submitButtonText={
                      editingQueue ? "Update Queue" : "Create Queue"
                    }
                    cancelButtonText="Cancel"
                    successMessage={
                      editingQueue
                        ? "Queue updated successfully!"
                        : "Queue created successfully!"
                    }
                    errorMessage={
                      editingQueue
                        ? "Failed to update queue"
                        : "Failed to create queue"
                    }
                    resetOnSuccess={true}
                    isSubmitting={
                      editingQueue
                        ? updateMutation.isPending
                        : createMutation.isPending
                    }
                  />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
function useQueuesMutations(): { crate: any } {
  throw new Error("Function not implemented.");
}
