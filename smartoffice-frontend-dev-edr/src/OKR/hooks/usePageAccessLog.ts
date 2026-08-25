import { useEffect } from "react";
import { useAuth } from "@/shared/context/AuthContext";
import { getSelectedPositionType } from "@/performance-management/utils/positionTypeUtils";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";

interface PageAccessRule {
  page: string;
  /**
   * Roles allowed to see this page. Use "" to also accept users with no roles.
   * Pass an empty array (or omit) to skip the role gate.
   */
  roles?: string[];
  /**
   * Position types allowed to see this page. Pass an empty array (or omit)
   * to skip the position-type gate.
   */
  positionTypes?: EPositionTypeKey[];
}

/**
 * Logs, once per page mount, who the current user is and whether they pass
 * the role gate and the position-type gate for a given page. Mirrors the OR
 * semantics used by OKRMenuLayout: when both gates are listed, satisfying
 * either is enough. Output goes to console.group so each navigation produces
 * one tidy entry.
 */
export const usePageAccessLog = ({
  page,
  roles,
  positionTypes,
}: PageAccessRule) => {
  const { user, selectedPositionId } = useAuth();

  useEffect(() => {
    const userRoles = user?.roles?.map((r) => r.key) ?? [];
    const positionType = getSelectedPositionType(user, selectedPositionId);

    const roleSpecified = !!(roles && roles.length > 0);
    const posSpecified = !!(positionTypes && positionTypes.length > 0);

    let rolePass: boolean | "n/a" = "n/a";
    if (roleSpecified) {
      rolePass = roles!.some((r) => userRoles.includes(r));
      if (!rolePass && roles!.includes("") && userRoles.length === 0) {
        rolePass = true;
      }
    }

    let posPass: boolean | "n/a" = "n/a";
    if (posSpecified) {
      posPass = positionType ? positionTypes!.includes(positionType) : false;
    }

    const finalAccess =
      roleSpecified && posSpecified
        ? rolePass === true || posPass === true
        : roleSpecified
          ? rolePass === true
          : posSpecified
            ? posPass === true
            : true;

    // eslint-disable-next-line no-console
    console.groupCollapsed(
      `[access] ${page} → ${finalAccess ? "ALLOWED" : "BLOCKED"}`,
    );
    // eslint-disable-next-line no-console
    console.log("user roles:", userRoles.length ? userRoles : "(none)");
    // eslint-disable-next-line no-console
    console.log("current position type:", positionType ?? "(none)");
    // eslint-disable-next-line no-console
    console.log(
      "role gate:",
      roleSpecified
        ? `${rolePass ? "PASS" : "FAIL"} (allowed: ${JSON.stringify(roles)})`
        : "n/a (no role rule)",
    );
    // eslint-disable-next-line no-console
    console.log(
      "position gate:",
      posSpecified
        ? `${posPass ? "PASS" : "FAIL"} (allowed: ${JSON.stringify(positionTypes)})`
        : "n/a (no position rule)",
    );
    // eslint-disable-next-line no-console
    console.log(
      "decision rule:",
      roleSpecified && posSpecified
        ? "role OR position"
        : roleSpecified
          ? "role only"
          : posSpecified
            ? "position only"
            : "open",
    );
    // eslint-disable-next-line no-console
    console.groupEnd();
  }, [page, roles, positionTypes, user, selectedPositionId]);
};
