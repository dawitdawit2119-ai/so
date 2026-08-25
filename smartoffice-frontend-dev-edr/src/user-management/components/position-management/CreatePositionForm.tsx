import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/shared/common/ui/input";
import { Button } from "@/shared/common/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/common/ui/form";
import { toast } from "sonner";
import { usePositionTypes } from "@/user-management/hooks/usePositionTypes";
import { usePositionTypeConfiguration } from "@/user-management/hooks/usePostionType";
import { positionTypePermissionService } from "@/user-management/services/api/positionTypePermissionService";
import { useNavigate } from "react-router-dom";
import { t } from "i18next";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnit } from "@/user-management/hooks/useUnit";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { SingleSelect } from "@/shared/common/ui/single-select";
import { UnitDto } from "@/user-management/dto/unit/unitDto";
import { PositionTypeDto } from "@/user-management/dto/positions/positionType";
import { useLocalizedName } from "@/shared/common/localizedName";
import { useOrganizations } from "@/super-admin/hooks/useOrganizations";
import { OrganizationDto } from "@/shared/dto/organization/organizationDto";
import i18n from "@/i18n";
import { PermissionSearch } from "./PermissionSearch";
import { useApplications } from "@/user-management/hooks/useApplications";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  nameAm: z.string().min(2),
  nameEn: z.string().min(2),
  permissions: z.array(z.string()),
});

type FormValues = z.infer<typeof formSchema>;

export interface CreatePositionFormProps {
  mode?: "create" | "edit";
  positionTypeId?: string;
  initialValues?: {
    nameAm: string;
    nameEn: string;
    unitId: string;
    key?: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const CreatePositionForm = ({
  mode = "create",
  positionTypeId,
  initialValues,
  onSuccess,
  onCancel,
}: CreatePositionFormProps = {}) => {
  const navigate = useNavigate();
  const {
    createPositionType,
    updatePositionType,
    positionTypes,
    isLoading: isLoadingPositionTypes,
  } = usePositionTypes();
  const { createConfiguration } = usePositionTypeConfiguration();
  const { user } = useAuth();
  const { getList, getById } = useUnit();
  const localizedName = useLocalizedName();
  const userOrganizationId =
    user?.employee && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>(
    userOrganizationId ?? "",
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialValues?.unitId ?? "",
  );
  const [selectedApplicationId, setSelectedApplicationId] =
    useState<string>("");
  const [copyFromPositionId, setCopyFromPositionId] = useState<string>("");
  const [isCopying, setIsCopying] = useState(false);
  const [isLoadingEditData, setIsLoadingEditData] = useState(mode === "edit");
  const hasLoadedEditData = useRef(false);
  const lang = i18n.language;
  const { applications, isLoading: isLoadingApplications } = useApplications();
  const queryClient = useQueryClient();

  const { organizationsResponse, isLoading: isLoadingOrgs } = useOrganizations(
    "Org",
    { take: 3000 },
  );

  const { data: unitsResponse, isLoading: isLoadingUnits } = getList(
    selectedOrganizationId,
    { take: 3000, skip: 0 },
  );

  const organizationOptions = useMemo(
    () =>
      (organizationsResponse?.items ?? []).map((org: OrganizationDto) => ({
        value: org.id,
        label: localizedName(org.name) || org.id,
      })),
    [organizationsResponse, localizedName],
  );

  const unitOptions = useMemo(
    () =>
      (unitsResponse?.data?.items ?? []).map((unit: UnitDto) => ({
        value: unit.id,
        label: localizedName(unit.name) || unit.id,
      })),
    [unitsResponse, localizedName],
  );

  const {
    data: editUnitResponse,
    isSuccess: isUnitSuccess,
    isError: isUnitError,
  } = getById(initialValues?.unitId ?? "");

  const {
    data: permissionsResponse,
    isSuccess: isPermissionsSuccess,
    isError: isPermissionsError,
  } = useQuery({
    queryKey: ["position-type-permissions", positionTypeId],
    queryFn: () =>
      positionTypePermissionService.getPermissionsByPositionTypeId(
        positionTypeId!,
      ),
    enabled: mode === "edit" && !!positionTypeId,
  });
  // Reset the selected unit when the organization changes so a unit from a
  // different org can't be submitted by mistake.
  useEffect(() => {
    if (mode === "edit") return;
    setSelectedUnitId("");
  }, [selectedOrganizationId, mode]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nameAm: initialValues?.nameAm ?? "",
      nameEn: initialValues?.nameEn ?? "",
      permissions: [],
    },
  });

  useEffect(() => {
    if (mode !== "edit" || !initialValues || !positionTypeId) return;
    if (hasLoadedEditData.current) return;

    const isUnitDone = !initialValues.unitId || isUnitSuccess || isUnitError;
    const isPermissionsDone = isPermissionsSuccess || isPermissionsError;

    if (isUnitDone && isPermissionsDone) {
      hasLoadedEditData.current = true;

      const unit = editUnitResponse?.data;
      if (unit) {
        setSelectedOrganizationId(unit.organizationId);
        setSelectedUnitId(unit.id);
      } else if (initialValues.unitId) {
        setSelectedUnitId(initialValues.unitId);
      }

      const ids = permissionsResponse?.data?.items?.map((p) => p.id) ?? [];
      form.reset({
        nameAm: initialValues.nameAm,
        nameEn: initialValues.nameEn,
        permissions: ids,
      });

      setIsLoadingEditData(false);
    }
  }, [
    mode,
    initialValues,
    positionTypeId,
    isUnitSuccess,
    isUnitError,
    isPermissionsSuccess,
    isPermissionsError,
    editUnitResponse,
    permissionsResponse,
    form,
  ]);

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    const currentPermissions = form.getValues("permissions");
    if (checked) {
      form.setValue("permissions", [...currentPermissions, permissionId]);
    } else {
      form.setValue(
        "permissions",
        currentPermissions.filter((id) => id !== permissionId),
      );
    }
  };

  const handleCopyFrom = async (positionTypeId: string) => {
    setCopyFromPositionId(positionTypeId);
    if (!positionTypeId) {
      form.setValue("permissions", []);
      return;
    }
    setIsCopying(true);
    try {
      const response =
        await positionTypePermissionService.getPermissionsByPositionTypeId(
          positionTypeId,
        );
      const ids = response.data.items?.map((p) => p.id) ?? [];
      form.setValue("permissions", ids);
    } catch {
      toast.error(t("contentManagement.copyPermissionsFailed"));
    } finally {
      setIsCopying(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    try {
      if (!selectedUnitId) {
        toast.error(t("organization.selectUnit"));
        return;
      }

      const payload = {
        name: {
          am: values.nameAm,
          en: values.nameEn,
        },
        key: values.nameEn.toLowerCase().replace(/\s+/g, "-"),
        unitId: selectedUnitId,
      };

      let targetId = positionTypeId;

      if (mode === "edit" && positionTypeId) {
        await updatePositionType.mutateAsync({
          id: positionTypeId,
          data: payload,
        });
      } else {
        const response = await createPositionType.mutateAsync(payload);
        targetId = response.data.id;

        // A brand-new position type has no PositionTypeConfiguration yet, so the
        // UI falls back to a misleading canAssignRecord=false. Create an explicit
        // default config up front. canAssignRecord defaults to true to stay
        // consistent with useCanAssignRecord (absent config => allowed).
        if (targetId && selectedOrganizationId) {
          try {
            await createConfiguration({
              positionTypeId: targetId,
              timeframe: "yearly",
              organizationId: selectedOrganizationId,
              canReceiveRecord: false,
              canAssignRecord: true,
              canCreateBankRecord: false,
            });
          } catch (configError) {
            // Don't fail position-type creation if the config call fails.
            console.error(
              "Failed to create default position type configuration",
              configError,
            );
          }
        }
      }

      if (targetId && values.permissions.length > 0) {
        await positionTypePermissionService.assignPermissionsToPositionType({
          firstId: targetId,
          secondIds: values.permissions,
        });
      }

      queryClient.invalidateQueries({
        queryKey: ["position-type"],
      });
      queryClient.invalidateQueries({ queryKey: ["position-types"] });
      queryClient.invalidateQueries({
        queryKey: ["position-type-permissions"],
      });
      toast.success(t("contentManagement.permissionSuccess"));

      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/user-management/position-management");
      }
    } catch {
      toast.error(t("contentManagement.permissionSuccess"));
    }
  };

  if (isLoadingEditData) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="nameEn"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("contentManagement.englishName")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g. HR Coordinator" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nameAm"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("contentManagement.amharicName")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g. ሰብል አያት" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ✅ Organization (searchable, all orgs) */}
        <div className="mb-4 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t("organization.organization") || "Organization"}
          </label>
          <SingleSelect
            options={organizationOptions}
            value={selectedOrganizationId}
            onValueChange={setSelectedOrganizationId}
            placeholder={
              isLoadingOrgs
                ? t("common.loading")
                : t("organization.selectOrganization") ||
                  "Select an organization"
            }
          />
        </div>

        {/* ✅ Unit Selector — searchable, scoped to picked org */}
        <div className="mb-4 w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t("organization.selectUnit")}
          </label>
          <SingleSelect
            options={unitOptions}
            value={selectedUnitId}
            onValueChange={setSelectedUnitId}
            placeholder={
              !selectedOrganizationId
                ? t("organization.selectOrganizationFirst") ||
                  "Select an organization first"
                : isLoadingUnits
                  ? t("common.loading")
                  : t("organization.selectUnit")
            }
          />
        </div>

        <div className="mb-4 w-1/2">
          <label className="block text-sm font-medium text-gray-700">
            {t("contentManagement.selectApplication")}
          </label>
          <Select
            value={selectedApplicationId}
            onValueChange={(value) => setSelectedApplicationId(value)}
            disabled={isLoadingApplications}>
            <SelectTrigger className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
              <SelectValue placeholder="Select an Application" />
            </SelectTrigger>
            <SelectContent className="max-h-60 overflow-y-auto">
              {applications?.map((app) => (
                <SelectItem key={app.id} value={app.id}>
                  {lang === "en" ? app.name.en : app.name.am}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {t("contentManagement.copyPermissionsFrom")}
          </label>
          <Select
            value={copyFromPositionId}
            onValueChange={handleCopyFrom}
            disabled={isLoadingPositionTypes || isCopying}>
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  isCopying
                    ? t("common.loading")
                    : t("contentManagement.selectPositionToCopy")
                }
              />
            </SelectTrigger>
            <SelectContent className="max-h-60 overflow-y-auto">
              {positionTypes.map((p: PositionTypeDto) => (
                <SelectItem key={p.id} value={p.id}>
                  {localizedName(p.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {t("contentManagement.copyPermissionsHint")}
          </p>
        </div>

        <FormField
          control={form.control}
          name="permissions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("contentManagement.permission")}</FormLabel>
              <PermissionSearch
                selectedPermissions={field.value}
                onPermissionChange={handlePermissionChange}
                applicationId={selectedApplicationId}
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (onCancel) {
                onCancel();
              } else {
                window.history.back();
              }
            }}>
            {t("common.Cancel")}
          </Button>
          <Button
            type="submit"
            disabled={
              createPositionType.isPending || updatePositionType.isPending
            }>
            {mode === "edit" ? t("delegation.update") : t("delegation.save")}
          </Button>
        </div>
      </form>
    </Form>
  );
};
