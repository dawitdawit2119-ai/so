import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Briefcase, Loader2, Users, X } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/common/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/common/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { toast } from "sonner";
import { Badge } from "@/shared/common/ui/badge";

import { useMajorTaskMutations } from "../../hooks/useMajorTasks";
import useSettings from "@/record-management/components/hooks/useSettings";

interface MajorTaskParticipantFormProps {
  majorTaskId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  existingParticipants?: any[];
  editData?: any; // For editing existing participant
}

interface ParticipantFormValues {
  positionIds: string[];
}

export default function MajorTaskParticipantForm({
  majorTaskId,
  isOpen,
  onClose,
  onSuccess,
  existingParticipants = [],
  editData,
}: MajorTaskParticipantFormProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!editData;
  const { immedateChildResponse } = useSettings();

  const form = useForm<ParticipantFormValues>({
    defaultValues: {
      positionIds: [],
    },
  });

  const selectedPositions = form.watch("positionIds");

  useEffect(() => {
    if (editData) {
      form.reset({
        positionIds: editData.positionId ? [editData.positionId] : [],
      });
    }
  }, [editData, form]);

  const mutations = useMajorTaskMutations();

  const onSubmit = async (values: ParticipantFormValues) => {
    if (values.positionIds.length === 0) {
      toast.error(
        t("majorTask.selectPositions", "Please select at least one position"),
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // If editing, update only that participant
      if (isEdit) {
        if (!editData?.id) {
          toast.error(
            t(
              "majorTask.participantIdMissing",
              "Cannot update: participant id is missing.",
            ),
          );
          return;
        }
        // Update the single participant with the first selected position
        await mutations.updateParticipant.mutateAsync({
          id: editData.id,
          payload: {
            majorTaskId,
            positionId: values.positionIds[0],
          },
        });
      } else {
        // Create participants for each selected position
        const positionIds = values.positionIds;

        // Get existing position IDs to avoid duplicates
        const existingPositionIds = new Set(
          existingParticipants?.map((p: any) => p.positionId) || [],
        );

        // Filter out already assigned positions
        const newPositionIds = positionIds.filter(
          (posId) => !existingPositionIds.has(posId),
        );

        if (newPositionIds.length === 0) {
          toast.error(
            t(
              "majorTask.allPositionsAssigned",
              "All selected positions are already assigned to this task",
            ),
          );
          return;
        }

        // Create participant records for each position
        for (const positionIdList of newPositionIds) {
          const positionId = [positionIdList];
          await mutations.createParticipant.mutateAsync({
            majorTaskId,
            positionId,
          });
        }

        toast.success(
          t(
            "majorTask.assignedMultipleParticipants",
            `Successfully assigned ${newPositionIds.length} Team Leader(s)`,
          ),
        );
      }

      onSuccess();
      form.reset();
    } catch {
      // hook's onError handles error display
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get position options from immediate child departments
  const allPositions =
    immedateChildResponse?.map((position: any) => ({
      id: position.id,
      name: position.name.en || position.name.am,
      data: position,
    })) || [];

  const getPositionName = (positionId: string) => {
    return allPositions.find((p) => p.id === positionId)?.name || positionId;
  };

  const addPosition = (positionId: string) => {
    if (!selectedPositions.includes(positionId)) {
      form.setValue("positionIds", [...selectedPositions, positionId]);
    }
  };

  const removePosition = (positionId: string) => {
    form.setValue(
      "positionIds",
      selectedPositions.filter((id) => id !== positionId),
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            {isEdit
              ? t("majorTask.editParticipant", "Edit Participant")
              : t("majorTask.addParticipants", "Assign Team Leader(s)")}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? t(
                  "majorTask.participantFormDescription",
                  "Update participant assignment",
                )
              : t(
                  "majorTask.multiParticipantDescription",
                  "Select one or more Team Leaders to assign this major task",
                )}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!isEdit && (
              <FormField
                control={form.control}
                name="positionIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      {t("majorTask.positions", "Team Leaders")} *
                    </FormLabel>
                    <div className="space-y-2">
                      <Select
                        value=""
                        onValueChange={(value) => {
                          if (value) {
                            addPosition(value);
                          }
                        }}
                        disabled={isSubmitting}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t(
                                "majorTask.selectPosition",
                                "Select a Team Leader",
                              )}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allPositions.map((position) => (
                            <SelectItem
                              key={position.id}
                              value={position.id}
                              disabled={selectedPositions.includes(position.id)}
                            >
                              {position.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {/* Selected positions display */}
                      {selectedPositions.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-600">
                            {t(
                              "majorTask.selectedTeamLeaders",
                              "Selected Team Leaders",
                            )}{" "}
                            ({selectedPositions.length})
                          </p>
                          <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                            {selectedPositions.map((posId) => (
                              <Badge
                                key={posId}
                                variant="default"
                                className="flex items-center gap-2 bg-blue-600"
                              >
                                {getPositionName(posId)}
                                <button
                                  type="button"
                                  onClick={() => removePosition(posId)}
                                  className="ml-1 hover:opacity-70"
                                  disabled={isSubmitting}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {isEdit && (
              <FormField
                control={form.control}
                name="positionIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      {t("majorTask.position", "Team Leader")} *
                    </FormLabel>
                    <Select
                      value={field.value[0] || ""}
                      onValueChange={(value) => field.onChange([value])}
                      disabled={isSubmitting}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={t(
                              "majorTask.selectPosition",
                              "Select a Team Leader",
                            )}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {allPositions.map((position) => (
                          <SelectItem key={position.id} value={position.id}>
                            {position.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                {t("common.cancel", "Cancel")}
              </Button>
              <Button
                type="submit"
                disabled={
                  isSubmitting || (!isEdit && selectedPositions.length === 0)
                }
                className="bg-primary hover:bg-primary-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("common.saving", "Saving")}
                  </>
                ) : isEdit ? (
                  t("majorTask.updateParticipant", "Update")
                ) : (
                  t(
                    "majorTask.assignParticipants",
                    `Assign (${selectedPositions.length})`,
                  )
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
