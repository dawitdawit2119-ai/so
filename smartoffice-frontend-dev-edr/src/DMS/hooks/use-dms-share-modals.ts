/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import axiosInstance from "@/shared/services/axiosInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { getUnitList } from "@/user-management/services/api/unitService";
import { fetchInternalReceivingDepartments } from "@/record-management/services/api/departmentService";
import { positionTypeService } from "@/user-management/services/api/positionTypesService";
import type { ShareModalCollaborator } from "@/DMS/components/documents/share-modal";
import {
  type UnitShareRow,
  unitShareRowKey,
  parseUnitShareRowKey,
} from "@/DMS/components/documents/unit-share-modal";
import type { CollaboratorRole } from "@/DMS/pages/_shared/types";
import {
  listDocumentCollaborators,
  listFolderCollaborators,
  listSharedUnits,
  listSharedDepartments,
  listSharedPositionTypes,
  shareWithUnit,
  shareWithDepartments,
  shareWithPositions,
  removeSharedUnit,
  removeSharedDepartment,
  removeSharedPositionType,
  sharedDepartmentPositionId,
  sharedPositionTypeId,
  patchCollaborator,
  deleteCollaborator,
  type ApiSharedUnit,
  type ApiSharedDepartment,
  type ApiSharedPositionType,
} from "@/DMS/api/dms.api";
import type { EditPermissionValues } from "@/DMS/components/documents/edit-permission-modal";

export type ShareTargetKind = "doc" | "folder";
export type ShareTarget = { kind: ShareTargetKind; id: string };

type ShareItemFn = (payload: {
  documentId?: string | null;
  folderId?: string | null;
  employeePositionId: string;
  role: CollaboratorRole;
}) => Promise<unknown>;

type ShareBulkFn = (payload: {
  documentId?: string | null;
  folderId?: string | null;

  collaborators: Array<{ employeePositionId: string; role: CollaboratorRole }>;
}) => Promise<unknown>;

async function fetchEmployeesWithUnit(unitId: string | number | null) {
  if (!unitId) return [];

  try {
    // First fetch to get count
    const countParams = new URLSearchParams();
    countParams.set("skip", "0");
    countParams.set("take", "1");

    const { data: countData } = await axiosInstance.get(
      `/employees/${unitId}/with-unit?${countParams.toString()}`,
      {
        headers: withHeaders(),
      },
    );

    const count = countData?.count || 1000;

    // Second fetch using count as take parameter
    const params = new URLSearchParams();
    params.set("skip", "0");
    params.set("take", String(count));

    const { data } = await axiosInstance.get(
      `/employees/${unitId}/with-unit?${params.toString()}`,
      {
        headers: withHeaders(),
      },
    );

    let items: any[] = Array.isArray(data) ? data : [];
    if (data?.items) {
      items = Array.isArray(data.items) ? data.items : [];
    }

    return items;
  } catch (e) {
    // Fallback: try without pagination parameters
    try {
      const { data } = await axiosInstance.get(
        `/employees/${unitId}/with-unit`,
        {
          headers: withHeaders(),
        },
      );

      let items: any[] = Array.isArray(data) ? data : [];
      if (data?.items) {
        items = Array.isArray(data.items) ? data.items : [];
      }

      return items;
    } catch {
      return [];
    }
  }
}

function pickUnitLabel(unit: any): string {
  const name = unit?.name;
  if (typeof name === "string") return name || unit?.key || "—";
  if (name && typeof name === "object")
    return name.en || name.am || unit?.key || "—";
  return unit?.key || "—";
}

function pickPositionLabel(position: any): string {
  const name = position?.name;
  if (typeof name === "string") return name || position?.key || "—";
  if (name && typeof name === "object")
    return name.en || name.am || position?.key || "—";
  return position?.key || "—";
}

async function fetchUnitShareRows(
  organizationId: string | null,
  unitId: string | number | null,
): Promise<UnitShareRow[]> {
  const rows: UnitShareRow[] = [];

  if (organizationId) {
    const res = await getUnitList(organizationId, { take: 1000, skip: 0 });
    const raw = res?.data;
    const items: any[] = Array.isArray(raw?.items)
      ? raw.items
      : Array.isArray(raw)
        ? raw
        : [];
    for (const u of items) {
      rows.push({
        unitId: String(u.id),
        kind: "unit",
        label: pickUnitLabel(u),
        subLabel: u.key ? String(u.key) : undefined,
      });
    }
  }

  try {
    const positionRes = await fetchInternalReceivingDepartments({
      take: 3000,
      skip: 0,
    });
    const positionItems = Array.isArray(positionRes?.items)
      ? positionRes.items
      : [];
    console.log("Fetched positions for unit share modal:", positionRes); // Debug log
    for (const p of positionItems) {
      const positionId = String(p.id ?? "");
      if (!positionId) continue;
      rows.push({
        unitId: positionId,
        kind: "department",
        label: pickPositionLabel(p),
        subLabel: p.key ? String(p.key) : undefined,
      });
    }
  } catch {
    // Departments are optional if the receiving-positions API is unavailable.
  }

  try {
    const params = { take: 1000, skip: 0 };
    const posTypeRes = unitId
      ? await positionTypeService.getCommonTypesById(String(unitId), params)
      : await positionTypeService.getAll(params);
    const posTypeItems = Array.isArray(posTypeRes?.data?.items)
      ? posTypeRes.data.items
      : [];
    for (const pt of posTypeItems) {
      const id = String(pt.id ?? "");
      if (!id) continue;
      rows.push({
        unitId: id,
        kind: "positionType",
        label: pickPositionLabel(pt),
        subLabel: pt.key ? String(pt.key) : undefined,
      });
    }
  } catch {
    // Position types are optional if the API is unavailable.
  }

  return rows;
}

function mapCollaborators(list: any): ShareModalCollaborator[] {
  const items = list?.items ?? list ?? [];
  return (Array.isArray(items) ? items : []).map((c: any) => {
    const ep = c.employeePosition ?? {};
    const emp = ep.employee ?? {};
    const pos = ep.position ?? {};
    const userName = c.user?.name ?? emp.name;
    const name =
      typeof userName === "object"
        ? (userName?.en ?? userName?.am ?? "")
        : (userName ?? c.userId ?? "—");
    const posName = pos?.name;
    const position =
      typeof posName === "object"
        ? (posName?.en ?? posName?.am ?? "")
        : (posName ?? "");
    return {
      id: c.id,
      employeePositionId: c.employeePositionId ?? ep.id ?? "",
      name,
      position,
      role: (c.role ?? "viewer") as CollaboratorRole,
      canDownload: c.canDownload ?? false,
    };
  });
}

const DEFAULT_ROLE: CollaboratorRole = "viewer";

export function useDmsShareModals(options: {
  shareItem: ShareItemFn;
  shareItemBulk: ShareBulkFn;
}) {
  const { shareItem, shareItemBulk } = options;
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const { userDetails } = useAuthUser();
  const unitId = userDetails?.employee?.[0]?.unitId ?? null;
  const organizationId = userDetails?.employee?.[0]?.organizationId ?? null;

  const [shareTarget, setShareTarget] = React.useState<ShareTarget | null>(
    null,
  );

  // --- User share ---
  const [shareOpen, setShareOpen] = React.useState(false);
  const [shareBusy, setShareBusy] = React.useState(false);
  const [shareErr, setShareErr] = React.useState<string | null>(null);
  const [employees, setEmployees] = React.useState<any[]>([]);
  const [empLoading, setEmpLoading] = React.useState(false);
  const [empSearch, setEmpSearch] = React.useState("");
  const [selectedEmpPosIds, setSelectedEmpPosIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  /** Per-recipient role map for user share: employeePositionId → CollaboratorRole */
  const [empRoleMap, setEmpRoleMap] = React.useState<
    Map<string, CollaboratorRole>
  >(() => new Map());
  /** Pre-existing collaborator records by employeePositionId */
  const [sharedEmpRecords, setSharedEmpRecords] = React.useState<
    Map<string, ShareModalCollaborator>
  >(() => new Map());

  const [shareCollaborators, setShareCollaborators] = React.useState<
    ShareModalCollaborator[]
  >([]);
  const [shareCollaboratorsLoading, setShareCollaboratorsLoading] =
    React.useState(false);

  const [editPermOpen, setEditPermOpen] = React.useState(false);
  const [editPermBusy, setEditPermBusy] = React.useState(false);
  const [editPermError, setEditPermError] = React.useState<string | null>(null);
  const [editPermTarget, setEditPermTarget] =
    React.useState<ShareModalCollaborator | null>(null);

  // --- Unit share ---
  const [unitShareOpen, setUnitShareOpen] = React.useState(false);
  const [unitShareBusy, setUnitShareBusy] = React.useState(false);
  const [unitShareErr, setUnitShareErr] = React.useState<string | null>(null);
  const [unitRows, setUnitRows] = React.useState<UnitShareRow[]>([]);
  const [unitsLoading, setUnitsLoading] = React.useState(false);
  const [unitSearch, setUnitSearch] = React.useState("");
  const [selectedRowKeys, setSelectedRowKeys] = React.useState<Set<string>>(
    () => new Set(),
  );
  /** Per-recipient role map for unit share: rowKey → CollaboratorRole */
  const [unitRoleMap, setUnitRoleMap] = React.useState<
    Map<string, CollaboratorRole>
  >(() => new Map());
  /** Role map seeded from API data for existing shares (used to initialise dropdowns). */
  const [unitSharedRoleMap, setUnitSharedRoleMap] = React.useState<
    Map<string, CollaboratorRole>
  >(() => new Map());

  const [sharedUnitRecords, setSharedUnitRecords] = React.useState<
    Map<string, ApiSharedUnit>
  >(() => new Map());
  const [sharedDepartmentRecords, setSharedDepartmentRecords] = React.useState<
    Map<string, ApiSharedDepartment>
  >(() => new Map());
  const [sharedPositionTypeRecords, setSharedPositionTypeRecords] =
    React.useState<Map<string, ApiSharedPositionType>>(() => new Map());

  React.useEffect(() => {
    if (!shareOpen || !unitId) return;
    (async () => {
      try {
        setEmpLoading(true);
        setShareErr(null);
        let list = await fetchEmployeesWithUnit(unitId);

        // Filter out the current user (logged-in user)
        const currentUserEmployeeId = userDetails?.employee?.[0]?.id;
        const currentUserId = userDetails?.id;
        const currentUserEmail = userDetails?.email;

        list = list.filter((emp: any) => {
          const empId = String(emp?.id ?? "");
          const empUserId = String(emp?.user?.id ?? emp?.userId ?? "");
          const empEmail = String(emp?.user?.email ?? emp?.email ?? "");

          if (currentUserEmployeeId && empId === String(currentUserEmployeeId)) {
            return false;
          }
          if (currentUserId && empUserId === String(currentUserId)) {
            return false;
          }
          if (currentUserEmail && empEmail.toLowerCase() === currentUserEmail.toLowerCase()) {
            return false;
          }
          return true;
        });

        // Deduplicate employees by ID to prevent showing same employee multiple times
        const seenIds = new Set<string>();
        list = list.filter((emp: any) => {
          const empId = String(emp?.id ?? "");
          if (!empId || seenIds.has(empId)) return false;
          seenIds.add(empId);
          return true;
        });

        setEmployees(list);
      } catch (e: any) {
        setEmployees([]);
        setShareErr(e?.message ?? "Failed to fetch employees");
      } finally {
        setEmpLoading(false);
      }
    })();
  }, [shareOpen, unitId, userDetails]);

  const loadSharedTargets = React.useCallback(
    async (target: ShareTarget, rows: UnitShareRow[]) => {
      const query =
        target.kind === "doc"
          ? { documentId: target.id }
          : { folderId: target.id };
      const [unitList, departmentList, positionTypeList] = await Promise.all([
        listSharedUnits(query),
        listSharedDepartments(query),
        listSharedPositionTypes(query),
      ]);
      const unitMap = new Map<string, ApiSharedUnit>();
      const departmentMap = new Map<string, ApiSharedDepartment>();
      const positionTypeMap = new Map<string, ApiSharedPositionType>();
      const keys = new Set<string>();
      // Seed the shared role map from API data
      const sharedRoles = new Map<string, CollaboratorRole>();

      for (const row of unitList) {
        const id = row.organizationUnitId
          ? String(row.organizationUnitId)
          : null;
        if (!id) continue;
        unitMap.set(id, row);
        const key = unitShareRowKey("unit", id);
        keys.add(key);
        if (row.role) sharedRoles.set(key, row.role as CollaboratorRole);
      }
      for (const row of departmentList) {
        const id = sharedDepartmentPositionId(row);
        if (!id) continue;
        departmentMap.set(id, row);
        const key = unitShareRowKey("department", id);
        keys.add(key);
        if (row.role) sharedRoles.set(key, row.role as CollaboratorRole);
      }
      for (const row of positionTypeList) {
        const id = sharedPositionTypeId(row);
        if (!id) continue;
        positionTypeMap.set(id, row);
        const key = unitShareRowKey("positionType", id);
        keys.add(key);
        if (row.role) sharedRoles.set(key, row.role as CollaboratorRole);
      }
      setSharedUnitRecords(unitMap);
      setSharedDepartmentRecords(departmentMap);
      setSharedPositionTypeRecords(positionTypeMap);
      setSelectedRowKeys(keys);
      setUnitSharedRoleMap(sharedRoles);
      // Initialise the role map from API data for pre-existing shares
      setUnitRoleMap(new Map(sharedRoles));
    },
    [],
  );

  React.useEffect(() => {
    if (!unitShareOpen || !shareTarget) return;
    let cancelled = false;
    (async () => {
      try {
        setUnitsLoading(true);
        setUnitShareErr(null);
        const rows = await fetchUnitShareRows(organizationId, unitId);
        if (cancelled) return;
        setUnitRows(rows);
        await loadSharedTargets(shareTarget, rows);
      } catch (e: any) {
        if (cancelled) return;
        setUnitRows([]);
        setUnitShareErr(e?.message ?? "Failed to fetch units and positions");
      } finally {
        if (!cancelled) setUnitsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [unitShareOpen, shareTarget, organizationId, unitId, loadSharedTargets]);

  const openUserShare = React.useCallback((target: ShareTarget) => {
    setShareTarget(target);
    setSelectedEmpPosIds(new Set());
    setSharedEmpRecords(new Map());
    setEmpRoleMap(new Map());
    setEmpSearch("");
    setShareErr(null);
    setShareCollaborators([]);
    setShareOpen(true);

    const fetcher =
      target.kind === "folder"
        ? listFolderCollaborators
        : listDocumentCollaborators;
    setShareCollaboratorsLoading(true);
    fetcher(target.id)
      .then((list) => {
        const mapped = mapCollaborators(list);
        setShareCollaborators(mapped);

        // Pre-select existing collaborators
        const existingIds = new Set<string>();
        const empMap = new Map<string, ShareModalCollaborator>();
        const roles = new Map<string, CollaboratorRole>();

        for (const c of mapped) {
          if (c.employeePositionId) {
            existingIds.add(c.employeePositionId);
            empMap.set(c.employeePositionId, c);
            roles.set(c.employeePositionId, c.role);
          }
        }
        setSelectedEmpPosIds(existingIds);
        setSharedEmpRecords(empMap);
        setEmpRoleMap(roles);
      })
      .catch(() => setShareCollaborators([]))
      .finally(() => setShareCollaboratorsLoading(false));
  }, []);

  const openUnitShare = React.useCallback((target: ShareTarget) => {
    setShareTarget(target);
    setUnitSearch("");
    setUnitShareErr(null);
    setSharedUnitRecords(new Map());
    setSharedDepartmentRecords(new Map());
    setSharedPositionTypeRecords(new Map());
    setSelectedRowKeys(new Set());
    setUnitRoleMap(new Map());
    setUnitSharedRoleMap(new Map());
    setUnitRows([]);
    setUnitShareOpen(true);
  }, []);

  const closeUserShare = React.useCallback(() => {
    if (shareBusy) return;
    setShareOpen(false);
    setShareErr(null);
  }, [shareBusy]);

  const closeUnitShare = React.useCallback(() => {
    if (unitShareBusy) return;
    setUnitShareOpen(false);
    setUnitShareErr(null);
  }, [unitShareBusy]);

  const toggleEmp = React.useCallback(
    async (employeePositionId: string) => {
      const wasSelected = selectedEmpPosIds.has(employeePositionId);
      const existing = sharedEmpRecords.get(employeePositionId);

      if (wasSelected && existing) {
        // Already shared on backend, delete immediately
        try {
          setShareBusy(true);
          setShareErr(null);
          await deleteCollaborator(existing.id);

          setSelectedEmpPosIds((prev) => {
            const next = new Set(prev);
            next.delete(employeePositionId);
            return next;
          });
          setSharedEmpRecords((prev) => {
            const next = new Map(prev);
            next.delete(employeePositionId);
            return next;
          });
          setEmpRoleMap((prev) => {
            const next = new Map(prev);
            next.delete(employeePositionId);
            return next;
          });
          toast.success(
            t("dms.documents.shareModal.removedSuccess", {
              defaultValue: "User access removed",
            }),
          );
        } catch (e: any) {
          handleError(e).then((msg) => {
            setShareErr(msg);
          });
        } finally {
          setShareBusy(false);
        }
        return;
      }

      // Normal toggle for new selections
      setSelectedEmpPosIds((prev) => {
        const next = new Set(prev);
        if (next.has(employeePositionId)) {
          next.delete(employeePositionId);
          setEmpRoleMap((m) => {
            const nm = new Map(m);
            nm.delete(employeePositionId);
            return nm;
          });
        } else {
          next.add(employeePositionId);
          setEmpRoleMap((m) => {
            if (m.has(employeePositionId)) return m;
            const nm = new Map(m);
            nm.set(employeePositionId, DEFAULT_ROLE);
            return nm;
          });
        }
        return next;
      });
    },
    [selectedEmpPosIds, sharedEmpRecords, handleError, t],
  );

  const submitUserShare = React.useCallback(async () => {
    if (!shareTarget) return;
    const ids = Array.from(selectedEmpPosIds);

    const docId = shareTarget.kind === "doc" ? shareTarget.id : null;
    const folderId = shareTarget.kind === "folder" ? shareTarget.id : null;

    // Get all position IDs associated with the current user
    const currentUserPositionIds = new Set<string>();
    if (userDetails?.employee) {
      for (const emp of userDetails.employee) {
        if (emp.positions) {
          for (const pos of emp.positions) {
            if (pos.employeePositionId) {
              currentUserPositionIds.add(String(pos.employeePositionId));
            }
          }
        }
      }
    }

    // Filter to only submit newly added users or existing ones whose role changed, and exclude current user
    const toShare = ids.filter((id) => {
      if (currentUserPositionIds.has(id)) {
        return false;
      }
      const existing = sharedEmpRecords.get(id);
      const currentRole = empRoleMap.get(id) ?? DEFAULT_ROLE;
      return !existing || existing.role !== currentRole;
    });

    if (toShare.length === 0) {
      setShareOpen(false);
      return;
    }

    try {
      setShareBusy(true);
      setShareErr(null);
      if (toShare.length === 1) {
        await shareItem({
          documentId: docId,
          folderId,
          employeePositionId: toShare[0],
          role: empRoleMap.get(toShare[0]) ?? DEFAULT_ROLE,
        });
      } else {
        await shareItemBulk({
          documentId: docId,
          folderId,
          collaborators: toShare.map((employeePositionId) => ({
            employeePositionId,
            role: empRoleMap.get(employeePositionId) ?? DEFAULT_ROLE,
          })),
        });
      }
      toast.success(
        t("dms.browse.toolbar.sharedSuccess", {
          defaultValue: "Shared successfully",
        }),
      );
      setShareOpen(false);
    } catch (e: any) {
      handleError(e).then((msg) => {
        setShareErr(msg);
      });
    } finally {
      setShareBusy(false);
    }
  }, [
    shareTarget,
    selectedEmpPosIds,
    empRoleMap,
    sharedEmpRecords,
    shareItem,
    shareItemBulk,
    handleError,
    t,
    userDetails,
  ]);

  const toggleUnit = React.useCallback(
    async (rowKey: string) => {
      if (!shareTarget) return;
      const parsed = parseUnitShareRowKey(rowKey);
      if (!parsed) return;
      const wasSelected = selectedRowKeys.has(rowKey);
      const existing =
        parsed.kind === "unit"
          ? sharedUnitRecords.get(parsed.id)
          : parsed.kind === "department"
            ? sharedDepartmentRecords.get(parsed.id)
            : sharedPositionTypeRecords.get(parsed.id);

      if (wasSelected && existing) {
        try {
          setUnitShareBusy(true);
          setUnitShareErr(null);
          if (parsed.kind === "unit") {
            await removeSharedUnit(existing.id);
            setSharedUnitRecords((prev) => {
              const next = new Map(prev);
              next.delete(parsed.id);
              return next;
            });
          } else if (parsed.kind === "department") {
            await removeSharedDepartment(existing.id);
            setSharedDepartmentRecords((prev) => {
              const next = new Map(prev);
              next.delete(parsed.id);
              return next;
            });
          } else {
            await removeSharedPositionType(existing.id);
            setSharedPositionTypeRecords((prev) => {
              const next = new Map(prev);
              next.delete(parsed.id);
              return next;
            });
          }
          setSelectedRowKeys((prev) => {
            const next = new Set(prev);
            next.delete(rowKey);
            return next;
          });
          setUnitRoleMap((m) => {
            const nm = new Map(m);
            nm.delete(rowKey);
            return nm;
          });
          setUnitSharedRoleMap((m) => {
            const nm = new Map(m);
            nm.delete(rowKey);
            return nm;
          });
          toast.success(
            t(
              parsed.kind === "unit"
                ? "dms.documents.unitShareModal.removedSuccess"
                : parsed.kind === "department"
                  ? "dms.documents.unitShareModal.removedDepartmentSuccess"
                  : "dms.documents.unitShareModal.removedPositionTypeSuccess",
              {
                defaultValue:
                  parsed.kind === "unit"
                    ? "Unit access removed"
                    : parsed.kind === "department"
                      ? "Department access removed"
                      : "Position Type access removed",
              },
            ),
          );
        } catch (e: any) {
          handleError(e).then((msg) => {
            setUnitShareErr(msg);
          });
        } finally {
          setUnitShareBusy(false);
        }
        return;
      }

      setSelectedRowKeys((prev) => {
        const next = new Set(prev);
        if (next.has(rowKey)) {
          next.delete(rowKey);
          setUnitRoleMap((m) => {
            const nm = new Map(m);
            nm.delete(rowKey);
            return nm;
          });
        } else {
          next.add(rowKey);
          // Assign default role when newly selected
          setUnitRoleMap((m) => {
            if (m.has(rowKey)) return m;
            const nm = new Map(m);
            nm.set(rowKey, DEFAULT_ROLE);
            return nm;
          });
        }
        return next;
      });
    },
    [
      shareTarget,
      selectedRowKeys,
      sharedUnitRecords,
      sharedDepartmentRecords,
      sharedPositionTypeRecords,
      t,
      handleError,
    ],
  );

  const submitUnitShare = React.useCallback(async () => {
    if (!shareTarget) return;
    const newUnitIds: string[] = [];
    const newDepartmentIds: string[] = [];
    const newPositionTypeIds: string[] = [];

    for (const key of selectedRowKeys) {
      const parsed = parseUnitShareRowKey(key);
      if (!parsed) continue;
      const currentRole = unitRoleMap.get(key) ?? DEFAULT_ROLE;

      if (parsed.kind === "unit") {
        const existing = sharedUnitRecords.get(parsed.id);
        if (!existing || existing.role !== currentRole) {
          newUnitIds.push(parsed.id);
        }
      } else if (parsed.kind === "department") {
        const existing = sharedDepartmentRecords.get(parsed.id);
        if (!existing || existing.role !== currentRole) {
          newDepartmentIds.push(parsed.id);
        }
      } else {
        const existing = sharedPositionTypeRecords.get(parsed.id);
        if (!existing || existing.role !== currentRole) {
          newPositionTypeIds.push(parsed.id);
        }
      }
    }

    if (
      !newUnitIds.length &&
      !newDepartmentIds.length &&
      !newPositionTypeIds.length
    ) {
      // Nothing new and no role updates, just close modal
      setUnitShareOpen(false);
      return;
    }

    const docId = shareTarget.kind === "doc" ? shareTarget.id : null;
    const folderId = shareTarget.kind === "folder" ? shareTarget.id : null;

    try {
      setUnitShareBusy(true);
      setUnitShareErr(null);
      for (const organizationUnitId of newUnitIds) {
        const rowKey = unitShareRowKey("unit", organizationUnitId);
        await shareWithUnit({
          documentId: docId,
          folderId,
          organizationUnitId,
          role: unitRoleMap.get(rowKey) ?? DEFAULT_ROLE,
          canDownload: true,
        });
      }
      if (newDepartmentIds.length === 1) {
        const rowKey = unitShareRowKey("department", newDepartmentIds[0]);
        await shareWithDepartments({
          documentId: docId,
          folderId,
          departmentId: newDepartmentIds[0],
          role: unitRoleMap.get(rowKey) ?? DEFAULT_ROLE,
          canDownload: true,
        });
      } else if (newDepartmentIds.length > 1) {
        for (const departmentId of newDepartmentIds) {
          const rowKey = unitShareRowKey("department", departmentId);
          await shareWithDepartments({
            documentId: docId,
            folderId,
            departmentId,
            role: unitRoleMap.get(rowKey) ?? DEFAULT_ROLE,
            canDownload: true,
          });
        }
      }
      if (newPositionTypeIds.length === 1) {
        const rowKey = unitShareRowKey("positionType", newPositionTypeIds[0]);
        await shareWithPositions({
          documentId: docId,
          folderId,
          positionId: newPositionTypeIds[0],
          role: unitRoleMap.get(rowKey) ?? DEFAULT_ROLE,
          canDownload: true,
        });
      } else if (newPositionTypeIds.length > 1) {
        for (const positionId of newPositionTypeIds) {
          const rowKey = unitShareRowKey("positionType", positionId);
          await shareWithPositions({
            documentId: docId,
            folderId,
            positionId,
            role: unitRoleMap.get(rowKey) ?? DEFAULT_ROLE,
            canDownload: true,
          });
        }
      }
      toast.success(
        t("dms.browse.toolbar.sharedSuccess", {
          defaultValue: "Shared successfully",
        }),
      );
      await loadSharedTargets(shareTarget, unitRows);
      setUnitShareOpen(false);
    } catch (e: any) {
      handleError(e).then((msg) => {
        setUnitShareErr(msg);
      });
    } finally {
      setUnitShareBusy(false);
    }
  }, [
    shareTarget,
    selectedRowKeys,
    sharedUnitRecords,
    sharedDepartmentRecords,
    sharedPositionTypeRecords,
    unitRoleMap,
    unitRows,
    loadSharedTargets,
    handleError,
    t,
  ]);

  const openEditPermission = React.useCallback(
    (collaborator: ShareModalCollaborator) => {
      setEditPermTarget(collaborator);
      setEditPermError(null);
      setEditPermOpen(true);
    },
    [],
  );

  const closeEditPermission = React.useCallback(() => {
    if (editPermBusy) return;
    setEditPermOpen(false);
    setEditPermTarget(null);
    setEditPermError(null);
  }, [editPermBusy]);

  const submitEditPermission = React.useCallback(
    async (values: EditPermissionValues) => {
      if (!editPermTarget) return;
      setEditPermBusy(true);
      setEditPermError(null);
      try {
        await patchCollaborator(editPermTarget.id, {
          employeePositionId: editPermTarget.employeePositionId,
          role: values.role,
          canDownload: values.canDownload,
        });
        toast.success(
          t("dms.editPermission.savedSuccess", {
            defaultValue: "Permission updated",
          }),
        );
        setShareCollaborators((prev) =>
          prev.map((c) =>
            c.id === editPermTarget.id
              ? {
                  ...c,
                  role: values.role as CollaboratorRole,
                  canDownload: values.canDownload,
                }
              : c,
          ),
        );
        setEditPermOpen(false);
        setEditPermTarget(null);
      } catch (e: any) {
        handleError(e).then((msg) => {
          setEditPermError(msg);
        });
      } finally {
        setEditPermBusy(false);
      }
    },
    [editPermTarget, handleError, t],
  );

  const sharedRowKeys = React.useMemo(() => {
    const keys = new Set<string>();
    for (const id of sharedUnitRecords.keys()) {
      keys.add(unitShareRowKey("unit", id));
    }
    for (const id of sharedDepartmentRecords.keys()) {
      keys.add(unitShareRowKey("department", id));
    }
    for (const id of sharedPositionTypeRecords.keys()) {
      keys.add(unitShareRowKey("positionType", id));
    }
    return keys;
  }, [sharedUnitRecords, sharedDepartmentRecords, sharedPositionTypeRecords]);

  const handleUserRoleChange = React.useCallback((id: string, role: CollaboratorRole) => {
    setEmpRoleMap((prev) => {
      const next = new Map(prev);
      next.set(id, role);
      return next;
    });
  }, []);

  const handleUnitRoleChange = React.useCallback((key: string, role: CollaboratorRole) => {
    setUnitRoleMap((prev) => {
      const next = new Map(prev);
      next.set(key, role);
      return next;
    });
  }, []);

  return {
    unitId,
    openUserShare,
    openUnitShare,
    userShare: {
      open: shareOpen,
      busy: shareBusy,
      error: shareErr,
      defaultRole: DEFAULT_ROLE,
      search: empSearch,
      onSearchChange: setEmpSearch,
      employees,
      empLoading,
      selectedIds: selectedEmpPosIds,
      onToggle: toggleEmp,
      roleMap: empRoleMap,
      onRoleChange: handleUserRoleChange,
      onClose: closeUserShare,
      onSubmit: submitUserShare,
      collaborators: shareCollaborators,
      collaboratorsLoading: shareCollaboratorsLoading,
      onEditCollaborator: openEditPermission,
    },
    unitShare: {
      open: unitShareOpen,
      busy: unitShareBusy,
      error: unitShareErr,
      defaultRole: DEFAULT_ROLE,
      search: unitSearch,
      onSearchChange: setUnitSearch,
      units: unitRows,
      unitsLoading,
      selectedRowKeys,
      sharedRowKeys,
      sharedRoleMap: unitSharedRoleMap,
      onToggle: toggleUnit,
      roleMap: unitRoleMap,
      onRoleChange: handleUnitRoleChange,
      onClose: closeUnitShare,
      onSubmit: submitUnitShare,
    },
    editPermission: {
      open: editPermOpen,
      busy: editPermBusy,
      error: editPermError,
      target: editPermTarget,
      onClose: closeEditPermission,
      onSave: submitEditPermission,
    },
  };
}
