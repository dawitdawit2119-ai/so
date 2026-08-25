import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePositions } from "@/user-management/hooks/usePosition";
import { TeamMemberDto } from "@/user-management/dto/teamMember/teamMember";
import { employeeService } from "@/user-management/services/api/employeesService";
import { EmployeeWithUnitDto } from "@/user-management/dto/employees/employees";

interface UseEmployeesData {
  employees: TeamMemberDto[];
  isLoading: boolean;
  setEmployees: (employees: TeamMemberDto[]) => void;
  refetch?: () => Promise<void>;
}

// Normalize positions into the shape EmployeePositionsDialog expects:
// { id, employeeId, position: { id, name: { am, en } } }.
const normalizePositions = (
  raw: any[] | undefined,
  employeeId?: string,
): TeamMemberDto["employeePositions"] =>
  (raw ?? [])
    .filter((ep: any) => ep?.position?.name)
    .map((ep: any) => ({
      id: ep.id,
      employeeId: ep.employeeId ?? employeeId,
      position: {
        id: ep.position?.id,
        name: ep.position?.name ?? { am: "", en: "" },
      },
    }));

// Every id a record could be joined on, from either endpoint.
const candidateKeys = (emp: any): string[] => {
  const keys = [emp?.id, emp?.user?.id, emp?.userId, emp?.employeeId];
  for (const ep of emp?.employeePositions ?? []) {
    keys.push(ep?.employeeId);
  }
  return keys.filter((k): k is string => typeof k === "string" && k.length > 0);
};

export const useEmployeesData = (
  positionId: string,
  organizationId?: string,
): UseEmployeesData => {
  const [employees, setEmployees] = useState<TeamMemberDto[]>([]);

  const { useEmployeesUnderPosition } = usePositions();
  const { data, isLoading, refetch } = useEmployeesUnderPosition(positionId);

  // The tree list endpoint (/positions/current/:id/employees) returns employees
  // whose employeePositions lack the nested { position: { name } } the dialog
  // renders, so the View Position dialog showed nothing. "Search All Employees"
  // works because it reads /employees/:orgId/by-organization, which embeds each
  // employee's full positions. Fetch that once per organization and merge the
  // positions in, while keeping the tree list's real user data
  // (userType/status/hasSetPassword).
  const { data: orgData } = useQuery({
    queryKey: ["orgEmployeesPositions", organizationId],
    queryFn: () =>
      employeeService.getEmployeesWithOrganizationById(organizationId as string),
    enabled: !!organizationId,
  });

  useEffect(() => {
    if (!data) return;

    const body = data.data;
    const list: any[] = Array.isArray(body) ? body : (body?.items ?? []);

    // Positions lookup keyed by every id an org employee exposes (its own id,
    // its user id, and the employeeId embedded in each of its positions), since
    // the tree endpoint may line up on any of them.
    const orgItems: EmployeeWithUnitDto[] = orgData?.data?.items ?? [];
    const positionsByKey = new Map<string, any[]>();
    for (const emp of orgItems) {
      const positions = emp.employeePositions ?? [];
      for (const key of candidateKeys(emp)) {
        if (!positionsByKey.has(key)) positionsByKey.set(key, positions);
      }
    }

    const merged = list.map((emp) => {
      const own = emp?.employeePositions ?? [];

      // The org endpoint is authoritative: its positions carry the nested
      // { position: { name } } the dialog renders. The tree endpoint often
      // returns positions without that nested object, so prefer the org match
      // and fall back to own only when the employee isn't in the org list.
      let source: any[] = [];
      for (const key of candidateKeys(emp)) {
        const found = positionsByKey.get(key);
        if (found && found.length > 0) {
          source = found;
          break;
        }
      }
      if (source.length === 0 && own.length > 0) {
        source = own;
      }

      return {
        ...emp,
        employeePositions: normalizePositions(source, emp?.id),
      };
    });

    setEmployees(merged);
  }, [data, orgData]);

  const refetchEmployees = async () => {
    if (refetch) {
      await refetch();
    }
  };

  return { employees, isLoading, setEmployees, refetch: refetchEmployees };
};
