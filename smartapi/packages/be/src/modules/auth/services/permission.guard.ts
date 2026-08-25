import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Type,
	UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { TCurrentUser } from "../types/current-user.type";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";

export function PermissionGuard(permissions: string[]): Type<CanActivate> {
	class PermissionsGuardMixin implements CanActivate {
		constructor(private reflector: Reflector) {}

		canActivate(
			context: ExecutionContext,
		): boolean | Promise<boolean> | Observable<boolean> {
			const request = context.switchToHttp().getRequest();

			const user: TCurrentUser = request.user;

			if (!permissions) return true;

			// const isPublic = this.reflector.getAllAndOverride<boolean>(
			// 	IS_PUBLIC_KEY,
			// 	[context.getHandler(), context.getClass()],
			// );

			// if (isPublic) {
			// 	return true;
			// }

			if (!user) {
				throw new UnauthorizedException("JsonWebTokenError");
			}

			const employee = user.employee; // filter with unit

			const positionPermissions =
				employee?.position?.permissions.map((p) => p.key) ?? [];
			const positionTypePermissions =
				employee?.position?.positionTypes?.flatMap(
					(positionType) =>
						positionType.positionTypePermissions?.map(
							(positionTypePermission) =>
								positionTypePermission.permission?.key,
						) ?? [],
				) ?? [];

			const userPermissions = user.permissions?.map((p) => p.key) ?? [];

			const allPermissions = [
				...userPermissions,
				...positionPermissions,
				...positionTypePermissions,
			];

			if (permissions.some((p) => allPermissions.includes(p))) {
				return true;
			}

			throw new ForbiddenException(
				`User does not have the required permissions. Required: ${permissions.join(", ")}`,
			);
		}

		private extractTokenFromHeader(request: Request) {
			const [type, token] = request.headers.authorization?.split(" ") ?? [];
			return type === "Bearer" ? token : undefined;
		}
	}
	return PermissionsGuardMixin;
}

export function checkUserPermission(
	user: TCurrentUser,
	requiredPermissionIds: string[] = [],
) {
	if (!requiredPermissionIds || requiredPermissionIds.length === 0) return;

	if (!user) {
		throw new UnauthorizedException("JsonWebTokenError");
	}

	const employeePermissions =
		user.employee?.position.permissions.map((p) => p.id) || [];
	const employeePositionTypePermissions =
		user.employee?.position.positionTypes?.flatMap(
			(positionType) =>
				positionType.positionTypePermissions?.map(
					(positionTypePermission) => positionTypePermission.permission?.id,
				) ?? [],
		) || [];

	const userPermissions = user.permissions?.map((p) => p.id) ?? [];

	const allPermissions = [
		...new Set([
			...userPermissions,
			...employeePermissions,
			...employeePositionTypePermissions,
		]),
	];

	const hasPermission = requiredPermissionIds.some((p) =>
		allPermissions.includes(p),
	);

	if (!hasPermission) {
		throw new ForbiddenException(
			`User does not have the required permissions. Required: ${requiredPermissionIds.join(", ")}`,
		);
	}
}
