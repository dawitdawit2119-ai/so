import axiosInstance from "@/shared/services/axiosInstance";
import { getEnvUrl } from "@/shared/config/env";
import { withHeaders } from "@/record-management/services/api/withHeaders";

// Common base URL for OKR services - configurable via environment variables
const OKR_BASE_URL =
  getEnvUrl("VITE_OBJECTIVE_API_URL", false) ||
  getEnvUrl("VITE_PERFORMANCE_API_URL");

export interface Position {
  id: string;
  name: {
    am: string;
    en: string;
  };
  key: string;
  rank: number;
  parentPositionId?: string;
  unitId: string;
  organizationId: string;
  projectId?: string;
  positionTypeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParticipantResponse {
  count: number;
  items: Position[];
}

export const fetchImmediateChildPositions = async (): Promise<Position[]> => {
  const response = await axiosInstance.get(
    `${OKR_BASE_URL}/positions/immediate-child`,
    { headers: withHeaders() },
  );

  // Handle the actual API response structure
  if (
    response.data &&
    response.data.items &&
    Array.isArray(response.data.items)
  ) {
    return response.data.items;
  } else if (Array.isArray(response.data)) {
    return response.data;
  } else {
    return [];
  }
};

export const fetchPositionById = async (
  positionId: string,
): Promise<Position> => {
  const response = await axiosInstance.get(
    `${OKR_BASE_URL}/positions/${positionId}`,
    { headers: withHeaders() },
  );
  return response.data;
};
