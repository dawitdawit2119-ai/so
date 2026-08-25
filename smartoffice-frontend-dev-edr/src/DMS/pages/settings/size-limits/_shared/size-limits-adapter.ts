/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  bytesToGb,
  gbToBytes,
  formatBytes,
  createOrganizationSizeLimit,
  listOrganizationSizeLimits,
  updateOrganizationSizeLimit,
  deleteOrganizationSizeLimit,
  createUnitSizeLimit,
  listUnitSizeLimits,
  updateUnitSizeLimit,
  deleteUnitSizeLimit,
  createPositionSizeLimit,
  listPositionSizeLimits,
  updatePositionSizeLimit,
  deletePositionSizeLimit,
  createEmployeePositionSizeLimit,
  listEmployeePositionSizeLimits,
  updateEmployeePositionSizeLimit,
  deleteEmployeePositionSizeLimit,
  createUserSizeLimit,
  listUserSizeLimits,
  updateUserSizeLimit,
  deleteUserSizeLimit,
} from "@/DMS/api/size-limits.api";

import type { SizeLimitType } from "./types";

export { bytesToGb, gbToBytes, formatBytes };

export type ListResult<T> = { count: number; items: T[] };

export function sizeLimitsAdapter(type: SizeLimitType) {
  if (type === "org") {
    return {
      list: (parentId: string, q: { page: number; limit: number }) =>
        listOrganizationSizeLimits(parentId, q) as Promise<ListResult<any>>,
      create: (payload: any) => createOrganizationSizeLimit(payload),
      update: (id: string, payload: any) => updateOrganizationSizeLimit(id, payload),
      del: (id: string) => deleteOrganizationSizeLimit(id),
      subjectField: "organizationId" as const,
      label: "Organization",
    };
  }

  if (type === "unit") {
    return {
      list: (parentId: string, q: { page: number; limit: number }) =>
        listUnitSizeLimits(parentId, q) as Promise<ListResult<any>>,
      create: (payload: any) => createUnitSizeLimit(payload),
      update: (id: string, payload: any) => updateUnitSizeLimit(id, payload),
      del: (id: string) => deleteUnitSizeLimit(id),
      subjectField: "unitId" as const,
      label: "Unit",
    };
  }

  if (type === "position") {
    return {
      list: (parentId: string, q: { page: number; limit: number }) =>
        listPositionSizeLimits(parentId, q) as Promise<ListResult<any>>,
      create: (payload: any) => createPositionSizeLimit(payload),
      update: (id: string, payload: any) => updatePositionSizeLimit(id, payload),
      del: (id: string) => deletePositionSizeLimit(id),
      subjectField: "positionId" as const,
      label: "Position",
    };
  }

  if (type === "employeePosition") {
    return {
      list: (parentId: string, q: { page: number; limit: number }) =>
        listEmployeePositionSizeLimits(parentId, q) as Promise<ListResult<any>>,
      create: (payload: any) => createEmployeePositionSizeLimit(payload),
      update: (id: string, payload: any) =>
        updateEmployeePositionSizeLimit(id, payload),
      del: (id: string) => deleteEmployeePositionSizeLimit(id),
      subjectField: "employeePositionId" as const,
      label: "Employee position",
    };
  }

  return {
    list: (parentId: string, q: { page: number; limit: number }) =>
      listUserSizeLimits(parentId, q) as Promise<ListResult<any>>,
    create: (payload: any) => createUserSizeLimit(payload),
    update: (id: string, payload: any) => updateUserSizeLimit(id, payload),
    del: (id: string) => deleteUserSizeLimit(id),
    subjectField: "userId" as const,
    label: "User",
  };
}
