import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CreatePositionTypePayload,
  PositionRequest,
  positionTypeService,
  UpdatePositionTypePayload,
} from "../services/api/positionTypesService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import {
  PositionTypeDto,
  PositionTypesListResponse,
} from "../dto/positions/positionType";

interface positionParams {
  take: number;
  skip: number;
  orderBy: string;
  order?: string;
}

interface UsePositionTypeManagerProps {
  id?: string;
  unitId?: string;
  organizationId?: string;
  params?: positionParams; // 👈 we expected query params to be passed like this
}

export const usePositionTypes = ({
  id,
  params = {
    take: 1000,
    skip: 0,
    orderBy: "createdAt:Desc",
  },
  unitId,
  organizationId,
}: UsePositionTypeManagerProps = {}) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["position-types", params],
    queryFn: () => positionTypeService.getAll(params).then((res) => res.data),
  });
  // Single Position Type (for edit)
  const {
    data: positionType,
    isLoading: isLoadingSingle,
    isError: isErrorSingle,
    refetch: refetchSingle,
  } = useQuery<PositionTypeDto>({
    queryKey: ["position-type", id],
    queryFn: () => positionTypeService.getById(id!).then((res) => res.data),
    enabled: !!id,
  });
  const {
    data: positionTypeByUnitId,
    isLoading: isLoadingPosition,
    isError: isErrorPosition,
    refetch: refetchPosition,
  } = useQuery<PositionTypesListResponse | undefined>({
    queryKey: ["position-type", unitId, params],
    queryFn: async () => {
      if (!unitId) return undefined;
      const res = await positionTypeService.getByUnitId(unitId, params);
      return res.data as PositionTypesListResponse | undefined;
    },
    enabled: !!unitId,
  });

  // Position types by organization ID
  const {
    data: positionTypeByOrgId,
    isLoading: isLoadingOrgPosition,
    isError: isErrorOrgPosition,
    refetch: refetchOrgPosition,
  } = useQuery<PositionTypesListResponse | undefined>({
    queryKey: ["position-type-org", organizationId, params],
    queryFn: async () => {
      if (!organizationId) return undefined;
      const res = await positionTypeService.getByOrganizationId(organizationId, params);
      return res.data as PositionTypesListResponse | undefined;
    },
    enabled: !!organizationId,
  });

  // Common types with organization ID (includes both org-specific and common types)
  const {
    data: commonPositionTypesByOrgId,
    isLoading: isLoadingCommonOrgTypes,
    isError: isErrorCommonOrgTypes,
    refetch: refetchCommonOrgTypes,
  } = useQuery<PositionTypesListResponse | undefined>({
    queryKey: ["position-types-common-org", organizationId, params],
    queryFn: async () => {
      if (!organizationId) return undefined;
      const res = await positionTypeService.getCommonTypesByOrganizationId(organizationId, params);
      return res.data as PositionTypesListResponse | undefined;
    },
    enabled: !!organizationId,
  });

  // Common types with unit ID (includes both unit-specific and common types)
  const {
    data: commonPositionTypes,
    isLoading: isLoadingCommonTypes,
    isError: isErrorCommonTypes,
    refetch: refetchCommonTypes,
  } = useQuery<PositionTypesListResponse | undefined>({
    queryKey: ["position-types-common", unitId, params],
    queryFn: async () => {
      if (!unitId) return undefined;
      const res = await positionTypeService.getCommonTypesById(unitId, params);
      return res.data as PositionTypesListResponse | undefined;
    },
    enabled: !!unitId,
  });

  // Create
  const createPositionType = useMutation({
    mutationFn: (payload: CreatePositionTypePayload) =>
      positionTypeService.create(payload),
    onSuccess: () => {
      toast.success("Position type created");
      queryClient.invalidateQueries({ queryKey: ["position-types"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  // Update
  const updatePositionType = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdatePositionTypePayload;
    }) => positionTypeService.update(id, data),
    onSuccess: () => {
      toast.success("Position type updated");
      queryClient.invalidateQueries({ queryKey: ["position-types"] });
      queryClient.invalidateQueries({ queryKey: ["position-type", id] });
    },
    onError: () => {},
  });

  //update positon from to
  const updatePositionTypeFromTo = useMutation({
    mutationFn: ({ toId, fromId }: { toId: string; fromId: string }) =>
      positionTypeService.updateFromto(toId, fromId),
    onSuccess: () => {
      toast.success("Position type migration updated");
      queryClient.invalidateQueries({ queryKey: ["position-types-to"] });
      queryClient.invalidateQueries({ queryKey: ["position-type", id] });
    },
    onError: () => {},
  });
  //update all postions
  const migratePositionsByPositions = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PositionRequest }) =>
      positionTypeService.updateByPostion(id, data),
    onSuccess: () => {
      toast.success("Position type migration updated");
      queryClient.invalidateQueries({ queryKey: ["position-types-migration"] });
      queryClient.invalidateQueries({ queryKey: ["position-type", id] });
    },
    onError: () => {},
  });

  // Delete
  const deletePositionType = useMutation({
    mutationFn: (id: string) => positionTypeService.delete(id),
    onSuccess: () => {
      toast.success("Position type deleted");
      queryClient.invalidateQueries({ queryKey: ["position-types"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    positionTypes: data?.items ?? [],
    positionTypeResponse: data,
    isLoading,
    isError,
    refetch,
    // single
    positionType,
    isLoadingSingle,
    isErrorSingle,
    refetchSingle,

    // mutations
    createPositionType,
    updatePositionType,
    deletePositionType,
    positionTypeByUnitId,
    migratePositionsByPositions,
    updatePositionTypeFromTo,
    refetchPosition,
    isErrorPosition,
    isLoadingPosition,
    // organization-based position types
    positionTypeByOrgId,
    refetchOrgPosition,
    isErrorOrgPosition,
    isLoadingOrgPosition,
    // common types with organization ID
    commonPositionTypesByOrgId,
    refetchCommonOrgTypes,
    isErrorCommonOrgTypes,
    isLoadingCommonOrgTypes,
    // common types with unit ID
    commonPositionTypes: commonPositionTypes?.items ?? [],
    isLoadingCommonTypes,
    isErrorCommonTypes,
    refetchCommonTypes,
  };
};
