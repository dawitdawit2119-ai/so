import {
	Injectable,
	CanActivate,
	ExecutionContext,
	ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { TCurrentUser } from "../types/current-user.type";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { SKIP_DELEGATION_CHECK } from "../decorators/skip-delegation-check.decorator";
import { Session } from "../../../entities/iam/user/session.entity";
import { EmployeePosition } from "../../../entities/iam/organization-structure/employee-position.entity";
import { ESessionStatus } from "../../../utils/enums/user.enum";

/** HTTP methods that only read data — allowed for users who have delegated. */
const DELEGATOR_READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

@Injectable()
export class HasActiveDelegationGuard implements CanActivate {
	constructor(
		private reflector: Reflector,
		@InjectDataSource() private readonly dataSource: DataSource,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest();
		const user: TCurrentUser = request.user;

		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (isPublic) {
			return true;
		}

		const skipDelegationCheck = this.reflector.getAllAndOverride<boolean>(
			SKIP_DELEGATION_CHECK,
			[context.getHandler(), context.getClass()],
		);

		if (skipDelegationCheck) {
			return true;
		}

		// Delegator may view (GET/HEAD/OPTIONS) but cannot mutate while delegated.
		if (user?.employee?.position?.hasDelegated) {
			const method = String(request.method ?? "").toUpperCase();
			if (DELEGATOR_READ_METHODS.has(method)) {
				return true;
			}
			throw new ForbiddenException("user_has_active_delegation");
		}

		if (
			user?.employee?.position?.delegationDeadline &&
			new Date() > new Date(user.employee.position.delegationDeadline)
		) {
			await this.terminateDelegationSessions(user);
			throw new ForbiddenException("user_delegation_deadline_passed");
		}

		if (
			user?.employee?.position?.delegationStartDate &&
			new Date() < new Date(user.employee.position.delegationStartDate)
		) {
			throw new ForbiddenException("user_delegation_not_started_yet");
		}

		return true;
	}

	private async terminateDelegationSessions(user: TCurrentUser): Promise<void> {
		const sessionRepo = this.dataSource.getRepository(Session);
		const empPosRepo = this.dataSource.getRepository(EmployeePosition);

		// Terminate current user's session
		await sessionRepo.update(
			{ id: user.sessionId },
			{ status: ESessionStatus.DELEGATION_EXPIRED },
		);

		// Resolve the other party's employeePositionId
		const otherEmployeePositionId = user.employee.position.isDelegate
			? user.employee.position.delegatorId // delegate → find delegator
			: user.employee.delegatedPositions?.find(
					(p) =>
						p.delegationDeadline && new Date() > new Date(p.delegationDeadline),
				)?.employeePositionId; // delegator → find expired delegate

		if (!otherEmployeePositionId) return;

		const otherPosition = await empPosRepo.findOne({
			where: { id: otherEmployeePositionId },
			relations: { employee: true },
			select: { id: true, employee: { id: true, userId: true } },
		});

		if (otherPosition?.employee?.userId) {
			await sessionRepo.update(
				{
					userId: otherPosition.employee.userId,
					status: ESessionStatus.ACTIVE,
				},
				{ status: ESessionStatus.DELEGATION_EXPIRED },
			);
		}
	}
}
