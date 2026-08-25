import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import { useToast } from "@/shared/common/ui/use-toast";

// Define the detail task schema
const detailTaskSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  majorTask: z.string().min(1, "Major task is required"),
  weight: z.number().min(0).max(100, "Weight must be between 0 and 100"),
  weightFromPlanYear: z
    .number()
    .min(0)
    .max(100, "Weight from plan year must be between 0 and 100"),
});

type DetailTaskFormData = z.infer<typeof detailTaskSchema>;

interface DetailTaskFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  yearId: string;
  editingTask?: DetailTaskFormData & { id: string };
}

export const DetailTaskFormDialog = ({
  isOpen,
  onClose,
  onSuccess,
  yearId,
  editingTask,
}: DetailTaskFormDialogProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();

  const form = useForm<DetailTaskFormData>({
    resolver: zodResolver(detailTaskSchema),
    defaultValues: editingTask || {
      name: "",
      description: "",
      majorTask: "",
      weight: 0,
      weightFromPlanYear: 0,
    },
  });

  const fields: FormField<DetailTaskFormData>[] = [
    {
      name: "name",
      label: "Task Name",
      type: "text",
      placeholder: "Enter task name",
      required: true,
      section: "Basic Information",
      colSpan: 12,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      placeholder: "Enter task description",
      rows: 3,
      section: "Basic Information",
      colSpan: 12,
    },
    {
      name: "majorTask",
      label: "Major Task",
      type: "text",
      placeholder: "Enter major task",
      required: true,
      section: "Task Details",
      colSpan: 12,
    },
    {
      name: "weight",
      label: "Weight (%)",
      type: "number",
      placeholder: "Enter weight percentage",
      min: 0,
      max: 100,
      required: true,
      section: "Task Details",
      colSpan: 6,
    },
    {
      name: "weightFromPlanYear",
      label: "Weight from Plan Year (%)",
      type: "number",
      placeholder: "Enter weight from plan year",
      min: 0,
      max: 100,
      required: true,
      section: "Task Details",
      colSpan: 6,
    },
  ];

  const handleSubmit = async (values: DetailTaskFormData) => {
    try {
      // TODO: Implement API call to create/update detail task
      console.log("Submitting detail task:", { ...values, yearId });

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: "Success",
        description: editingTask
          ? "Detail task updated successfully"
          : "Detail task created successfully",
      });

      onSuccess();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save detail task",
        variant: "destructive",
      });
      throw error;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingTask ? "Edit Detail Task" : "Create Detail Task"}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4">
          <GenericForm
            form={form}
            fields={fields}
            onSubmit={handleSubmit}
            onCancel={onClose}
            submitButtonText={editingTask ? "Update Task" : "Create Task"}
            cancelButtonText="Cancel"
            successMessage={
              editingTask
                ? "Task updated successfully"
                : "Task created successfully"
            }
            errorMessage="Failed to save task"
            resetOnSuccess={!editingTask}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
