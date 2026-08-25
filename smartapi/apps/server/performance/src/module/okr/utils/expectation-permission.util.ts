import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { ForbiddenException } from "@nestjs/common";

type TExpectationAction = "create" | "update" | "delete" | "view";

const EXPECTATION_PERMISSIONS: Record<
	TExpectationAction,
	Record<"weekly" | "default", EPerformancePermissionKey>
> = {
	create: {
		weekly: EPerformancePermissionKey.CREATE_WEEKLY_EXPECTATION,
		default: EPerformancePermissionKey.CREATE_EXPECTATION,
	},
	update: {
		weekly: EPerformancePermissionKey.UPDATE_WEEKLY_EXPECTATION,
		default: EPerformancePermissionKey.UPDATE_EXPECTATION,
	},
	delete: {
		weekly: EPerformancePermissionKey.DELETE_WEEKLY_EXPECTATION,
		default: EPerformancePermissionKey.DELETE_EXPECTATION,
	},
	view: {
		weekly: EPerformancePermissionKey.VIEW_WEEKLY_EXPECTATION,
		default: EPerformancePermissionKey.VIEW_EXPECTATION,
	},
};

export function getUserPermissionKeys(user: TCurrentUser): string[] {
	const positionPermissions =
		user.employee?.position?.permissions.map((p) => p.key) ?? [];
	const userPermissions = user.permissions?.map((p) => p.key) ?? [];
	return [...userPermissions, ...positionPermissions];
}

export function getExpectationPermissionKey(
	action: TExpectationAction,
	timeframe: EPlanTimeframe,
): EPerformancePermissionKey {
	return timeframe === EPlanTimeframe.WEEKLY
		? EXPECTATION_PERMISSIONS[action].weekly
		: EXPECTATION_PERMISSIONS[action].default;
}

export function assertExpectationPermission(
	user: TCurrentUser,
	action: TExpectationAction,
	timeframe: EPlanTimeframe,
) {
	const requiredPermission = getExpectationPermissionKey(action, timeframe);
	const allPermissions = getUserPermissionKeys(user);

	if (!allPermissions.includes(requiredPermission)) {
		throw new ForbiddenException(
			`User does not have the required permissions. Required: ${requiredPermission}`,
		);
	}
}

export function canViewExpectationTimeframe(
	user: TCurrentUser,
	timeframe: EPlanTimeframe,
): boolean {
	const allPermissions = getUserPermissionKeys(user);
	return allPermissions.includes(
		getExpectationPermissionKey("view", timeframe),
	);
}
