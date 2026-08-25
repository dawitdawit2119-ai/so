import { ForbiddenException } from "@nestjs/common";
import { TCurrentUser } from "../../../../../../../packages/be/src/modules/auth/types/current-user.type";
import {
	checkUserPermission,
	PermissionGuard,
} from "../../../../../../../packages/be/src/modules/auth/services/permission.guard";

describe("checkUserPermission", () => {
	const user = {
		permissions: [],
		employee: {
			position: {
				permissions: [],
				positionTypes: [
					{
						positionTypePermissions: [
							{ permission: { id: "permission-id", key: "position:type" } },
						],
					},
				],
			},
		},
	} as TCurrentUser;

	it("accepts a permission supplied by a linked position type", () => {
		expect(() => checkUserPermission(user, ["permission-id"])).not.toThrow();
	});

	it("allows PermissionGuard checks against linked position type permissions", () => {
		const Guard = PermissionGuard(["position:type"]);
		const guard = new Guard({} as any);
		const context = {
			switchToHttp: () => ({ getRequest: () => ({ user }) }),
		} as any;

		expect(guard.canActivate(context)).toBe(true);
	});

	it("rejects a permission missing from all permission sources", () => {
		expect(() => checkUserPermission(user, ["missing-permission"])).toThrow(
			ForbiddenException,
		);
	});
});
