import {
	CanActivate,
	ExecutionContext,
	Injectable,
	Logger,
	UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { verifyToken } from "./../../../utils/token";
import { TCurrentTokenUser, TCurrentUser } from "../types/current-user.type";
import {
	CURRENT_POSITION_ID,
	CURRENT_PROJECT_ID,
	DELEGATOR_POSITION_ID,
	CURRENT_UNIT_ID,
	CURRENT_ORGANIZATION_ID,
} from "../../../utils/constants/tenant.constant";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { Session } from "../../../entities/iam/user/session.entity";
import { ESessionStatus } from "../../../utils/enums/user.enum";

@Injectable()
export class JwtGuard implements CanActivate {
	constructor(
		private reflector: Reflector,
		@InjectDataSource() private readonly dataSource: DataSource,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest();

		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (isPublic) {
			return true;
		}

		const token = this.extractTokenFromHeader(request);
		const unitId = this.extractCurrentUnitIdFromHeader(request);

		if (!token) {
			throw new UnauthorizedException(
				"JsonWebTokenError",
				"jwt must be provided",
			);
		}
		const tokenUser: { id: string } = verifyToken(token);

		const sessionRepository = this.dataSource.getRepository(Session);
		const session = await sessionRepository.findOne({
			where: { id: tokenUser.id },
		});

		if (!session) {
			throw new UnauthorizedException("JsonWebTokenError", "invalid session");
		}

		if (session.status !== ESessionStatus.ACTIVE) {
			throw new UnauthorizedException("JsonWebTokenError", "invalid session");
		}

		if (!session.expiryTime || session.expiryTime <= new Date()) {
			await sessionRepository.update(
				{ id: session.id },
				{ status: ESessionStatus.EXPIRED },
			);
			throw new UnauthorizedException("JsonWebTokenError", "session expired");
		}

		request.currentUnitId = unitId;

		const user = this.parseToken(
			request,
			session.userInfo,
			session.id,
		) as TCurrentUser;

		const now = new Date();
		if (
			user?.employee?.position?.delegationDeadline &&
			user.employee.position.delegationDeadline <= now
		) {
			await sessionRepository.update(
				{ id: session.id },
				{ status: ESessionStatus.DELEGATION_EXPIRED },
			);
			throw new UnauthorizedException("JsonWebTokenError", "session expired");
		}
		request.user = user;

		request.auditUser = {
			sessionId: session.id,
			userId: request.user.id,
			username: request.user.username,
			name: request.user.name,
			email: request.user.email,
			employeeId: request.user.employee?.id,
			positionId: request.user.employee?.position?.id,
			employeePositionId: request.user.employee?.position?.employeePositionId,
		};

		request.auditFilter = {
			userId: request.user.id,
		};

		return true;
	}

	private extractTokenFromHeader(request: Request) {
		const [type, token] = request.headers.authorization?.split(" ") ?? [];
		return type === "Bearer" ? token : undefined;
	}

	private extractCurrentUnitIdFromHeader(request: Request): string | undefined {
		return request.headers[CURRENT_UNIT_ID] as string | undefined;
	}

	private parseToken(
		request: Request,
		user: TCurrentTokenUser,
		sessionId: string,
	): TCurrentUser {
		const unitId = request.headers[CURRENT_UNIT_ID] as string;
		const organizationId = request.headers[CURRENT_ORGANIZATION_ID] as string;
		const delegatorId = request.headers[DELEGATOR_POSITION_ID] as string;
		const projectId = request.headers[CURRENT_PROJECT_ID] as string;
		const positionId = request.headers[CURRENT_POSITION_ID] as string;

		if (!user) return undefined;

		const now = new Date();

		const parsedUser: TCurrentUser = {
			...user,
			email: user.email,
			employee: (() => {
				const employees = user.employee ?? [];
				const scopedEmployees = employees.filter(
					(e) =>
						(!organizationId || e.organizationId === organizationId) &&
						(!unitId || e.unitId === unitId),
				);
				const employeesToSearch = scopedEmployees.length
					? scopedEmployees
					: employees;

				const emp =
					employeesToSearch.find((e) =>
						e.positions?.find((p) => p?.id === positionId),
					) || employeesToSearch[0];
				if (!emp) return undefined;
				return {
					...emp,
					position: Array.isArray(emp.positions)
						? emp.positions?.find((p) => {
								if (delegatorId && projectId) {
									return p.id === delegatorId && p.projectId === projectId;
								}
								if (delegatorId) {
									return p.employeePositionId === delegatorId;
								}
								if (projectId) return p.projectId === projectId;
								if (positionId) return p.id === positionId;
							}) || emp.positions[0]
						: emp.positions,
					delegatedPositions: Array.isArray(emp.positions)
						? emp.positions.filter((p) => p.isDelegate)
						: [],
				};
			})(),
			name: user.name,
			sharepointId: user.sharepointId,
			userType: user.userType,
			status: user.status,
			sessionId,
			username: user.username,
			phoneNumber: user.phoneNumber,
			hasFinishedRegistration: user.hasFinishedRegistration,
			hasFinishedDMSOnboarding: user.hasFinishedDMSOnboarding,
			permissions: user.permissions,
			roles: user.roles,
		};

		return parsedUser;
	}
}
