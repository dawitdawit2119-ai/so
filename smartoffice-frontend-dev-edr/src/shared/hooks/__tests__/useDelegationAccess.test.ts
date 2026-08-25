import { renderHook } from "@testing-library/react";
import { useIsDelegator } from "../useDelegationAccess";
import { useAuthUser } from "../useAuthUser";

jest.mock("../useAuthUser");

const mockedUseAuthUser = useAuthUser as jest.MockedFunction<typeof useAuthUser>;

type TestPosition = {
  id: string;
  employeePositionId: string;
  hasDelegated: boolean;
};

const buildAuthUser = ({
  positions,
  activePositionLookupId,
  selectedPositionId,
}: {
  positions: TestPosition[];
  activePositionLookupId?: string | null;
  selectedPositionId?: string | null;
}) =>
  ({
    unFilteredUserDetails: { employee: [{ positions }] },
    activePositionLookupId: activePositionLookupId ?? null,
    selectedPositionId: selectedPositionId ?? null,
  }) as unknown as ReturnType<typeof useAuthUser>;

const DELEGATED: TestPosition = {
  id: "pos-delegated",
  employeePositionId: "emp-pos-delegated",
  hasDelegated: true,
};

const HELD: TestPosition = {
  id: "pos-held",
  employeePositionId: "emp-pos-held",
  hasDelegated: false,
};

describe("useIsDelegator", () => {
  afterEach(() => jest.resetAllMocks());

  it("is true while acting as a position that was delegated away", () => {
    mockedUseAuthUser.mockReturnValue(
      buildAuthUser({
        positions: [DELEGATED, HELD],
        activePositionLookupId: "emp-pos-delegated",
      }),
    );

    expect(renderHook(() => useIsDelegator()).result.current).toBe(true);
  });

  it("is false while acting as a position the user still holds", () => {
    mockedUseAuthUser.mockReturnValue(
      buildAuthUser({
        positions: [DELEGATED, HELD],
        activePositionLookupId: "emp-pos-held",
      }),
    );

    expect(renderHook(() => useIsDelegator()).result.current).toBe(false);
  });

  it("resolves the active position by id as well as employeePositionId", () => {
    mockedUseAuthUser.mockReturnValue(
      buildAuthUser({
        positions: [DELEGATED, HELD],
        activePositionLookupId: "pos-delegated",
      }),
    );

    expect(renderHook(() => useIsDelegator()).result.current).toBe(true);
  });

  it("falls back to selectedPositionId when no active lookup id is set", () => {
    mockedUseAuthUser.mockReturnValue(
      buildAuthUser({
        positions: [DELEGATED, HELD],
        activePositionLookupId: null,
        selectedPositionId: "emp-pos-delegated",
      }),
    );

    expect(renderHook(() => useIsDelegator()).result.current).toBe(true);
  });

  // Regression: an unrecognised current-position-id cookie must not resolve to
  // "not a delegator" and hand a delegator write access.
  it("fails closed when the active position cannot be resolved", () => {
    mockedUseAuthUser.mockReturnValue(
      buildAuthUser({
        positions: [DELEGATED, HELD],
        activePositionLookupId: "stale-cookie-value",
      }),
    );

    expect(renderHook(() => useIsDelegator()).result.current).toBe(true);
  });

  it("stays false on an unresolvable position when nothing is delegated", () => {
    mockedUseAuthUser.mockReturnValue(
      buildAuthUser({
        positions: [HELD],
        activePositionLookupId: "stale-cookie-value",
      }),
    );

    expect(renderHook(() => useIsDelegator()).result.current).toBe(false);
  });

  it("is false before the profile has loaded", () => {
    mockedUseAuthUser.mockReturnValue({
      unFilteredUserDetails: undefined,
      activePositionLookupId: null,
      selectedPositionId: null,
    } as unknown as ReturnType<typeof useAuthUser>);

    expect(renderHook(() => useIsDelegator()).result.current).toBe(false);
  });
});
