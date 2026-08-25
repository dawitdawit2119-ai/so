import axios from "axios";
import { useCanDelegate } from "@/record-management/components/hooks/useCanDelegate";
import { useDelegations } from "@/record-management/components/hooks/useDelegations";

/**
 * True when the position the user is currently acting as has an active
 * delegation, i.e. the user is acting as a delegator.
 *
 * Uses the same server-side check (`GET /employee-positions/can-delegate`)
 * that the Delegation page uses to control the "Add Delegation" button.
 * When the backend reports `status: false`, the user already has an active
 * delegation and must not perform any mutating actions.
 */
export const useIsDelegator = (): boolean => {
  const { data: canDelegateResponse, isLoading } = useCanDelegate();
  if (isLoading) return false;
  return canDelegateResponse?.status === false;
};

/** True when a failed request was rejected with 403 Forbidden. */
export const isForbiddenError = (error: unknown): boolean => {
  if (axios.isAxiosError(error)) return error.response?.status === 403;
  return (
    (error as { response?: { status?: number } } | null)?.response?.status ===
    403
  );
};

export interface DelegationAccess {
  /** The user has delegated a position away. */
  isDelegator: boolean;
  /** The backend denied the list request outright — show the lock-out view. */
  isBlocked: boolean;
  /** The backend served the data, but the delegator may not change anything. */
  isReadOnly: boolean;
}

/**
 * Resolves what a delegator is allowed to do on a record page. Uses the same
 * server-side check (`GET /employee-positions/can-delegate`) that the
 * Delegation page uses. The backend is the authority: 403 locks the page,
 * any successful response grants read-only access for the duration of the
 * delegation.
 *
 * @param error the list query's error, or undefined while it succeeds
 */
export const useDelegationAccess = (error?: unknown): DelegationAccess => {
  const isDelegator = useIsDelegator();
  const { delegations } = useDelegations({
    orderBy: "employeePosition.createdAt:DESC",
  });
  const isBlocked = isDelegator && isForbiddenError(error);
  const latestDelegation = delegations?.data?.[0];
  const hasActiveNonPendingDelegation =
    !!latestDelegation &&
    latestDelegation.isCurrent &&
    latestDelegation.status?.toUpperCase() !== "PENDING";
  const isReadOnly = isDelegator && hasActiveNonPendingDelegation && !isBlocked;

  return { isDelegator, isBlocked, isReadOnly };
};

/**
 * Read-only flag for action controls nested inside a record page.
 *
 * Uses the same active-delegation check (`useCanDelegate`) that the
 * Delegation page uses to control the "Add Delegation" button. When the
 * backend reports the user cannot delegate (because they already have an
 * active delegation), this returns true and all mutating actions are hidden.
 */
export const useIsReadOnly = (): boolean => useIsDelegator();
