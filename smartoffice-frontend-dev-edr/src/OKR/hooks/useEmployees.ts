import { useMemo } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import {
  fetchImmediateChildEmployees,
  type Employee,
  type EmployeeResponse,
} from "../services/api/employeeService";
import {
  getChildPositions,
  getEmployeesUnderPosition,
} from "@/user-management/services/api/positionService";
import { useAuth } from "@/shared/context/AuthContext";

export const useImmediateChildEmployees = () => {
  const { selectedPositionId } = useAuth();
  return useQuery({
    // Bake selectedPositionId into the key so switching positions returns a
    // distinct cache entry (and refetches with the up-to-date header).
    queryKey: ["employees", "immediate-child", selectedPositionId],
    queryFn: fetchImmediateChildEmployees,
  });
};

// export const useMyImmediateChild

/**
 * Loads participant candidates for the current creator position.
 *
 * Primary: GET /employees/immediate-child.
 * Fallback (only when the primary returns an empty list): walk the org tree
 *   1. GET /positions/children/:currentPositionId
 *   2. For every child position, GET /positions/current/:childPositionId/employees
 *      (issued in parallel via useQueries)
 *   3. Merge + dedupe by employee.id, drop entries with no employeePositions.
 *
 * The returned `data` mirrors EmployeeResponse so existing consumers don't
 * need to branch on which source the data came from.
 */
export const useParticipantEmployees = () => {
  const { user, selectedPositionId } = useAuth();
  const primary = useImmediateChildEmployees();

  // The fallback uses the position's own id (not employeePositionId), since
  // /positions/children/:id is keyed by position id.
  const myPositionId = useMemo(() => {
    const allPositions =
      user?.employee?.flatMap((emp) => emp.positions ?? []) ?? [];
    const active =
      allPositions.find(
        (p) =>
          p.employeePositionId === selectedPositionId ||
          p.id === selectedPositionId,
      ) ?? allPositions[0];
    return active?.id ?? null;
  }, [user, selectedPositionId]);

  const primaryEmpty =
    primary.isSuccess && (primary.data?.items?.length ?? 0) === 0;

  const childrenQuery = useQuery({
    queryKey: ["positionChildren", "participantFallback", myPositionId],
    queryFn: () => getChildPositions(myPositionId!),
    enabled: !!myPositionId && primaryEmpty,
  });

  const childPositions: { id: string }[] = useMemo(
    () => childrenQuery.data?.data?.items ?? [],
    [childrenQuery.data],
  );

  const employeeQueries = useQueries({
    queries: childPositions.map((cp) => ({
      queryKey: ["positionEmployees", "participantFallback", cp.id],
      queryFn: () => getEmployeesUnderPosition(cp.id),
      enabled: !!cp.id && primaryEmpty,
    })),
  });

  const fallbackData: EmployeeResponse | undefined = useMemo(() => {
    if (!primaryEmpty) return undefined;

    const merged: Employee[] = [];
    const seen = new Set<string>();

    for (const q of employeeQueries) {
      const body = q.data?.data;
      const list: Employee[] = Array.isArray(body)
        ? body
        : (body?.items ?? []);
      for (const emp of list) {
        if (!emp || seen.has(emp.id)) continue;
        if (!emp.employeePositions || emp.employeePositions.length === 0)
          continue;
        seen.add(emp.id);
        merged.push(emp);
      }
    }

    return { count: merged.length, items: merged };
  }, [primaryEmpty, employeeQueries]);

  if (!primaryEmpty) return primary;

  const fallbackLoading =
    childrenQuery.isLoading || employeeQueries.some((q) => q.isLoading);

  return {
    ...primary,
    data: fallbackData,
    isLoading: primary.isLoading || fallbackLoading,
  };
};
