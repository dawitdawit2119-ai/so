import { withHeaders } from "@/record-management/services/api/withHeaders";
import axiosInstance from "@/shared/services/axiosInstance";
import {
  PositionTypeDto,
  PositionTypesListResponse,
} from "@/user-management/dto/positions/positionType";
import { AxiosResponse } from "axios";

export interface PositionTypesHeaders {
  delegatorPositionId: string;
  currentProjectId: string;
}
export interface PositionRequest {
  positionIds: string[];
}

export interface CreatePositionTypePayload {
  name: {
    am: string;
    en: string;
  };
  key: string;
  unitId: string;
}
export interface Params {
  take?: number;
  skip?: number;
  orderBy?: string;
  order?: string;
}

export interface UpdatePositionTypePayload extends Partial<CreatePositionTypePayload> {}

export const positionTypeService = {
  getAll: (
    params?: Record<string, any>,
  ): Promise<AxiosResponse<PositionTypesListResponse>> =>
    axiosInstance.get(`/position-types`, { headers: withHeaders(), params }),

  getById: (id: string): Promise<AxiosResponse<PositionTypeDto>> =>
    axiosInstance.get(`/position-types/${id}`, { headers: withHeaders() }),

  getByUnitId: (
    id: string,
    params?: Params,
  ): Promise<AxiosResponse<PositionTypesListResponse>> =>
    axiosInstance.get(`/position-types/list/${id}`, {
      headers: withHeaders(),
      params,
    }),

  getByOrganizationId: (
    id: string,
    params?: Params,
  ): Promise<AxiosResponse<PositionTypesListResponse>> =>
    axiosInstance.get(`/position-types/list/${id}`, {
      headers: withHeaders(),
      params,
    }),

  getCommonTypesByOrganizationId: (
    id: string,
    params?: Params,
  ): Promise<AxiosResponse<PositionTypesListResponse>> =>
    axiosInstance.get(`/position-types/list-with-commons/${id}`, {
      headers: withHeaders(),
      params,
    }),

  getCommonTypesById: (
    id: string,
    params: Params,
  ): Promise<AxiosResponse<PositionTypesListResponse>> =>
    axiosInstance.get(`/position-types/list-with-commons/${id}`, {
      headers: withHeaders(),
      params,
    }),

  create: (
    payload: CreatePositionTypePayload,
  ): Promise<AxiosResponse<PositionTypeDto>> =>
    axiosInstance.post(`/position-types`, payload, { headers: withHeaders() }),

  update: (
    id: string,
    payload: UpdatePositionTypePayload,
  ): Promise<AxiosResponse<PositionTypeDto>> =>
    axiosInstance.put(`/position-types/${id}`, payload, {
      headers: withHeaders(),
    }),
  updateFromto: (toId: string, fromId: string): Promise<AxiosResponse> =>
    axiosInstance.patch(
      `/position-types/${toId}/migrate-position-from/${fromId}`,
    ),
  updateByPostion: (
    id: string,
    data: PositionRequest,
  ): Promise<AxiosResponse> =>
    axiosInstance.patch(
      `/position-types/${id}/migrate-position-by-position`,
      data,
    ),
  delete: (id: string): Promise<AxiosResponse<void>> =>
    axiosInstance.delete(`/position-types/${id}`, { headers: withHeaders() }),
};
