import axiosInstance from "@/shared/services/axiosInstance";
import { getEnvUrl } from "@/shared/config/env";
import { withHeaders } from "@/record-management/services/api/withHeaders";

// Base URL for employee services - configurable via environment variables
const EMPLOYEE_BASE_URL = getEnvUrl("VITE_API_URL");

export interface EmployeePosition {
  id: string;
  createdAt: string;
  updatedAt: string;
  isCurrent: boolean;
  status: string;
  position?: {
    id: string;
    name?: {
      am: string;
      en: string;
    };
  };
}

export interface Employee {
  id: string;
  name: {
    am: string;
    en: string;
  };
  email?: string;
  phone?: string;
  organizationId: string;
  unitId: string;
  userId: string;
  employeePositions: EmployeePosition[];
  position?: {
    id: string;
    name: {
      am: string;
      en: string;
    };
  };
  department?: {
    id: string;
    name: {
      am: string;
      en: string;
    };
  };
}

export interface EmployeeResponse {
  count: number;
  items: Employee[];
}

export const fetchImmediateChildEmployees =
  async (): Promise<EmployeeResponse> => {
    const response = await axiosInstance.get(
      `${EMPLOYEE_BASE_URL}/employees/immediate-child`,
      { headers: withHeaders() },
    );
    return response.data;
  };
