import { FormEvent, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Input } from "@/shared/common/ui/input";
import { Label } from "@/shared/common/ui/label";
import { ScrollArea } from "@/shared/common/ui/scroll-area";
import { useLocalizedName } from "@/shared/common/localizedName";
import { cn } from "@/super-admin/lib/utils";
import { useOrganizations } from "@/super-admin/hooks/useOrganizations";
import {
  assignOrgAdminRole,
  RemoveOrAssignOrgAdminPayload,
} from "@/super-admin/services/api/userRoleService";
import { useEmployees } from "@/user-management/hooks/useEmployees";

interface AssignOrgAdminDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AssignOrgAdminDialog({
  isOpen,
  onClose,
  onSuccess,
}: AssignOrgAdminDialogProps) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const localizedName = useLocalizedName();
  const [selectedOrg, setSelectedOrg] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [search, setSearch] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  const { organizationsResponse, isLoading: isLoadingOrgs } = useOrganizations(
    "Org",
    { take: 300 }
  );

  const {
    employeesResponseByOrg,
    isLoadingEmployeesByOrg: isLoadingEmployees,
  } = useEmployees({
    organizationId: selectedOrg || undefined,
    params: { take: 3000, skip: 0 },
  });

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    const employees = employeesResponseByOrg?.items ?? [];

    if (!query) return employees;

    return employees.filter((employee) => {
      const name = localizedName(employee.user.name).toLowerCase();
      const email = employee.user.email?.toLowerCase() ?? "";

      return name.includes(query) || email.includes(query);
    });
  }, [employeesResponseByOrg, localizedName, search]);

  const resetForm = () => {
    setSelectedOrg("");
    setSelectedUser("");
    setSearch("");
  };

  const handleClose = () => {
    if (isAssigning) return;
    resetForm();
    onClose();
  };

  const handleOrganizationChange = (organizationId: string) => {
    setSelectedOrg(organizationId);
    setSelectedUser("");
    setSearch("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedOrg || !selectedUser) {
      toast.error(t("organization.allFieldsRequired", "All fields are required"));
      return;
    }

    const payload: RemoveOrAssignOrgAdminPayload = {
      organizationId: selectedOrg,
      userId: selectedUser,
    };

    setIsAssigning(true);

    try {
      await assignOrgAdminRole(payload);
      await queryClient.invalidateQueries({
        queryKey: ["organizationAdmins"],
      });
      resetForm();
      onClose();
      onSuccess();
    } catch (error: any) {
      toast.error(t("organization.userAssignFailed"), {
        description: error?.response?.data?.message,
      });
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-[750px]">
        <DialogHeader>
          <DialogTitle>
            {t(
              "organization.assignAdminToOrganization",
              "Assign admin to organization"
            )}
          </DialogTitle>
          <DialogDescription>
            {t(
              "organization.assignOrgAdminInstructions",
              "Select an organization and a user to assign as its administrator."
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                {t("organization.organizations")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              {isLoadingOrgs ? (
                <div className="flex h-[350px] items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <ScrollArea className="h-[350px] rounded-md border border-gray-200 p-2 dark:border-gray-700">
                  <div className="space-y-1">
                    {organizationsResponse?.items?.map((organization) => (
                      <button
                        key={organization.id}
                        type="button"
                        onClick={() =>
                          handleOrganizationChange(organization.id)
                        }
                        className={cn(
                          "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors",
                          selectedOrg === organization.id
                            ? "bg-green-200 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                            : "text-gray-700 hover:bg-green-100 dark:text-gray-300 dark:hover:bg-green-900/30"
                        )}
                      >
                        <span>{localizedName(organization.name)}</span>
                        {selectedOrg === organization.id && (
                          <Check className="h-4 w-4" />
                        )}
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                {t("organization.users")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              {!selectedOrg ? (
                <div className="flex h-[350px] items-center justify-center rounded-md border border-gray-200 p-4 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                  <p className="text-center text-sm">
                    {t("organization.selectOrganizationFirst")}
                  </p>
                </div>
              ) : isLoadingEmployees ? (
                <div className="flex h-[350px] items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-2">
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t(
                      "organization.searchOrganizationUsers",
                      "Search organization users"
                    )}
                  />
                  <ScrollArea className="h-[308px] rounded-md border border-gray-200 p-2 dark:border-gray-700">
                    <div className="space-y-1">
                      {filteredEmployees.map((employee) => (
                        <button
                          key={employee.user.id}
                          type="button"
                          onClick={() => setSelectedUser(employee.user.id)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors",
                            selectedUser === employee.user.id
                              ? "bg-purple-200 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300"
                              : "text-gray-700 hover:bg-purple-100 dark:text-gray-300 dark:hover:bg-purple-900/30"
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">
                              {localizedName(employee.user.name) ||
                                employee.user.email}
                            </p>
                            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                              {employee.user.email}
                            </p>
                          </div>
                          {selectedUser === employee.user.id && (
                            <Check className="ml-2 h-4 w-4 shrink-0" />
                          )}
                        </button>
                      ))}
                      {filteredEmployees.length === 0 && (
                        <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
                          {t("organization.noUsersFound")}
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isAssigning}
            >
              {t("common.Cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isAssigning || !selectedOrg || !selectedUser}
              className="bg-green-600 hover:bg-green-700"
            >
              {isAssigning && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isAssigning
                ? t("organization.assigning")
                : t("organization.assignUser")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
