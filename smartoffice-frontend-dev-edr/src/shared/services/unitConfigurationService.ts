import { AxiosResponse } from "axios";
import axiosInstance from "./axiosInstance";

export type AddReferenceNumberPayload = {
  referenceNumberPrefix?: { am: string; en: string };
  externalReferenceNumberPrefix?: { am: string; en: string };
  internalMemoReferenceNumberPrefix?: { am: string; en: string };
};

export type UpdateInternalMemoPrefixPayload = {
  referenceNumberPrefix?: { am: string; en: string };
  externalReferenceNumberPrefix?: { am: string; en: string };
  internalMemoReferenceNumberPrefix?: { am: string; en: string };
};

export type UpdateExternalReferencePrefixPayload = {
  referenceNumberPrefix?: { am: string; en: string };
  externalReferenceNumberPrefix?: { am: string; en: string };
  internalMemoReferenceNumberPrefix?: { am: string; en: string };
};

export type DeleteReferenceNumberPayload = {
  recordSequenceTypes: string[];
};

// sequence-count.dto.ts

export enum SequenceType {
  EXTERNAL_REFERENCE_NUMBER = "externalReferenceNumberPrefix",
  INTERNAL_MEMO_REFERENCE_NUMBER = "internalMemoReferenceNumberPrefix",
  REFERENCE_NUMBER = "referenceNumberPrefix",
}

export interface ReferenceNumbersResponse {
  id?: string;
  name: SequenceType;
  number: {
    am: string | { am: string };
    en?: string | { am: string };
  };
  sequenceId: string;
  count: number;
}

export interface UnitConfigurationResponse extends ReferenceNumbersResponse {
  id?: string;
  unitId?: string;
  [key: string]: unknown;
}

export interface CanReceiveComplaintResponse {
  canReceiveComplaint: boolean;
  unitId?: string;
  unitName?: string;
}

const errorMessage = (error: unknown, fallback: string) => {
  const err = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };
  return err?.response?.data?.message || err?.message || fallback;
};

const isUnitNotFoundError = (error: unknown) => {
  const err = error as {
    response?: { status?: number; data?: { message?: string } };
    message?: string;
  };
  const message = err?.response?.data?.message || err?.message || "";
  return err?.response?.status === 400 && /unit not found/i.test(message);
};

const createAxiosResponse = <T>(data: T): AxiosResponse<T> => ({
  data,
  status: 200,
  statusText: "OK",
  headers: {},
  config: {} as any,
});

const parseCanReceiveComplaintFlag = (value: unknown): boolean =>
  value === true || value === 1 || value === "true" || value === "1";

const normalizeCanReceiveComplaintResponse = (
  payload: unknown,
  fallbackUnitId: string,
): CanReceiveComplaintResponse => {
  if (!payload || typeof payload !== "object") {
    return { canReceiveComplaint: false, unitId: fallbackUnitId };
  }

  const root = payload as Record<string, unknown>;
  const nested =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;
  const listItem = Array.isArray(nested.items)
    ? (nested.items[0] as Record<string, unknown> | undefined)
    : undefined;
  const source = listItem ?? nested;

  return {
    canReceiveComplaint: parseCanReceiveComplaintFlag(
      source.canReceiveComplaint ?? source.can_receive_complaint,
    ),
    unitId:
      (typeof source.unitId === "string" && source.unitId) ||
      (typeof source.unit_id === "string" && source.unit_id) ||
      fallbackUnitId,
    unitName:
      typeof source.unitName === "string"
        ? source.unitName
        : typeof source.unit_name === "string"
          ? source.unit_name
          : undefined,
  };
};

const fetchComplaintEligibilityFromUnitConfig = async (
  unitId: string,
): Promise<CanReceiveComplaintResponse | null> => {
  const listRes = await axiosInstance.get(`/unit-configurations/list/${unitId}`);
  const config = listRes.data?.items?.[0];
  if (!config) return null;

  return {
    canReceiveComplaint: parseCanReceiveComplaintFlag(config.canReceiveComplaint),
    unitId: config.unitId ?? unitId,
  };
};

const fetchComplaintEligibilityFromEndpoint = async (
  unitId: string,
): Promise<CanReceiveComplaintResponse> => {
  try {
    const res = await axiosInstance.get(
      `/unit-configurations/can-receive-complaint`,
      { params: { unitId } },
    );
    return normalizeCanReceiveComplaintResponse(res.data, unitId);
  } catch {
    const res = await axiosInstance.get(
      `/unit-configurations/can-receive-complaint`,
    );
    const normalized = normalizeCanReceiveComplaintResponse(res.data, unitId);

    if (
      normalized.unitId &&
      normalized.unitId !== unitId &&
      !normalized.canReceiveComplaint
    ) {
      return { canReceiveComplaint: false, unitId };
    }

    if (normalized.unitId && normalized.unitId !== unitId) {
      return {
        ...normalized,
        canReceiveComplaint: normalized.unitId === unitId
          ? normalized.canReceiveComplaint
          : false,
        unitId,
      };
    }

    return { ...normalized, unitId: normalized.unitId ?? unitId };
  }
};
export const unitConfigurationService = {
  getReferenceNumbers: async (
    unitId: string,
  ): Promise<AxiosResponse<ReferenceNumbersResponse[]>> => {
    try {
      return await axiosInstance.get(
        `/unit-configurations/${unitId}/reference-number`,
      );
    } catch (error) {
      if (isUnitNotFoundError(error)) {
        return createAxiosResponse<ReferenceNumbersResponse[]>([]);
      }
      throw new Error(errorMessage(error, "Failed to fetch reference numbers"));
    }
  },
  getTagBasedReferences: async (
    unitId: string,
    tagId?: string,
  ): Promise<AxiosResponse<ReferenceNumbersResponse[]>> => {
    try {
      return await axiosInstance.get(`/record-prefixes/list/${unitId}/`);
    } catch (error) {
      if (isUnitNotFoundError(error)) {
        return createAxiosResponse<ReferenceNumbersResponse[]>([]);
      }
      throw new Error(errorMessage(error, "Failed to fetch reference numbers"));
    }
  },

  getUnitConfiguration: async (
    unitId: string,
  ): Promise<AxiosResponse<UnitConfigurationResponse>> => {
    try {
      return await axiosInstance.get(`/unit-configurations/${unitId}`);
    } catch (error) {
      throw new Error(
        errorMessage(error, "Failed to fetch unit configuration"),
      );
    }
  },

  addReferenceNumber: async (
    unitId: string,
    payload: AddReferenceNumberPayload,
  ): Promise<AxiosResponse<ReferenceNumbersResponse>> => {
    try {
      return await axiosInstance.post(
        `/unit-configurations/${unitId}/reference-number`,
        payload,
      );
    } catch (error) {
      if (isUnitNotFoundError(error)) {
        await axiosInstance.post(`/unit-configurations`, { unitId });
        return await axiosInstance.post(
          `/unit-configurations/${unitId}/reference-number`,
          payload,
        );
      }
      throw new Error(errorMessage(error, "Failed to add reference numbers"));
    }
  },

  deleteReferenceNumber: async (
    id: string,
    payload: DeleteReferenceNumberPayload,
  ): Promise<AxiosResponse<void>> => {
    try {
      return await axiosInstance.delete(`/unit-configurations/${id}/reference-number`, {
        data: payload,
      });
    } catch (error) {
      throw new Error(errorMessage(error, "Failed to delete reference number"));
    }
  },

  updateInternalMemoReferencePrefix: async (
    unitId: string,
    payload: UpdateInternalMemoPrefixPayload,
  ): Promise<AxiosResponse<ReferenceNumbersResponse>> => {
    try {
      return await axiosInstance.patch(
        `/unit-configurations/add-internal-memo-reference-number-prefix/${unitId}`,
        payload,
      );
    } catch (error) {
      if (isUnitNotFoundError(error)) {
        await axiosInstance.post(`/unit-configurations`, { unitId });
        return await axiosInstance.patch(
          `/unit-configurations/add-internal-memo-reference-number-prefix/${unitId}`,
          payload,
        );
      }
      throw new Error(
        errorMessage(error, "Failed to update internal memo reference prefix"),
      );
    }
  },

  updateExternalReferencePrefix: async (
    unitId: string,
    payload: UpdateExternalReferencePrefixPayload,
  ): Promise<AxiosResponse<ReferenceNumbersResponse>> => {
    try {
      return await axiosInstance.patch(
        `/unit-configurations/add-external-reference-number-prefix/${unitId}`,
        payload,
      );
    } catch (error) {
      if (isUnitNotFoundError(error)) {
        await axiosInstance.post(`/unit-configurations`, { unitId });
        return await axiosInstance.patch(
          `/unit-configurations/add-external-reference-number-prefix/${unitId}`,
          payload,
        );
      }
      throw new Error(
        errorMessage(error, "Failed to update external reference prefix"),
      );
    }
  },

  // Whether the given unit can receive complaints.
  getCanReceiveComplaint: async (
    unitId: string,
  ): Promise<AxiosResponse<CanReceiveComplaintResponse>> => {
    if (!unitId?.trim()) {
      throw new Error("Unit ID is required to check complaint receiving.");
    }

    try {
      const fromUnitConfig = await fetchComplaintEligibilityFromUnitConfig(
        unitId,
      );
      if (fromUnitConfig) {
        return createAxiosResponse(fromUnitConfig);
      }
    } catch {
      // Fall back to dedicated eligibility endpoint below.
    }

    const fromEndpoint = await fetchComplaintEligibilityFromEndpoint(unitId);
    return createAxiosResponse(fromEndpoint);
  },
};