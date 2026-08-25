import { ExpectationAmendment } from "@/so/entities/performance/okr/expectation-amendment.entity";
import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { EAmendmentRequestStatus } from "@/so/utils/enums/performance/expectation-amendment.enum";
import { BadRequestException, ForbiddenException } from "@nestjs/common";
import { DataSource, EntityManager, LessThan, MoreThan } from "typeorm";
import { isExpectationPeriodActive } from "./achievement-validation.util";

export {
	computeAmendmentExpiresAt,
	DEFAULT_AMENDMENT_GRANT_DAYS,
} from "./expectation-amendment-time.util";

export async function expireStaleAmendmentGrants(
	manager: EntityManager,
	now: Date = new Date(),
): Promise<void> {
	await manager.getRepository(ExpectationAmendment).update(
		{
			status: EAmendmentRequestStatus.APPROVED,
			expiresAt: LessThan(now),
		},
		{ status: EAmendmentRequestStatus.EXPIRED },
	);
}

export async function findActiveAmendmentGrant(
	manager: EntityManager,
	expectationId: string,
	employeePositionId: string,
	now: Date = new Date(),
): Promise<ExpectationAmendment | null> {
	await expireStaleAmendmentGrants(manager, now);

	return manager.getRepository(ExpectationAmendment).findOne({
		where: {
			expectationId,
			employeePositionId,
			status: EAmendmentRequestStatus.APPROVED,
			expiresAt: MoreThan(now),
		},
		order: { expiresAt: "DESC" },
	});
}

export type AchievementPostingAccess = {
	/** Present when posting is allowed only via an active amendment grant. */
	amendmentId?: string;
};

/**
 * Period still open → normal post.
 * Period closed → require an active approved amendment grant on this leaf.
 * Approving an already-tagged amended achievement is allowed even if the grant later expired.
 */
export async function resolveAchievementPostingAccess(
	manager: EntityManager,
	expectation: Pick<Expectation, "id" | "endDate">,
	employeePositionId: string,
	options: {
		now?: Date;
		existingAmendmentId?: string | null;
		/** When true, an existing amendmentId on the achievement is enough to proceed. */
		allowExistingAmendmentTag?: boolean;
	} = {},
): Promise<AchievementPostingAccess> {
	const now = options.now ?? new Date();

	if (isExpectationPeriodActive(expectation, now)) {
		return {};
	}

	if (options.allowExistingAmendmentTag && options.existingAmendmentId) {
		return { amendmentId: options.existingAmendmentId };
	}

	const grant = await findActiveAmendmentGrant(
		manager,
		expectation.id,
		employeePositionId,
		now,
	);
	if (grant) {
		return { amendmentId: grant.id };
	}

	throw new BadRequestException(
		"Achievements cannot be posted after the expectation period ends. Request an amendment to reopen this expectation.",
	);
}

export async function assertAmendmentApprover(
	dataSource: DataSource,
	submitterEmployeePositionId: string,
	approverPositionId: string,
	approverEmployeePositionId: string,
): Promise<void> {
	if (submitterEmployeePositionId === approverEmployeePositionId) {
		throw new ForbiddenException(
			"You cannot approve your own amendment request",
		);
	}

	const rows = await dataSource.query(
		`SELECT ep.position_id AS "submitterPositionId", p.parent_position_id AS "parentPositionId"
		 FROM iam.employee_positions ep
		 INNER JOIN iam.positions p ON p.id = ep.position_id AND p.deleted_at IS NULL
		 WHERE ep.id = $1`,
		[submitterEmployeePositionId],
	);
	const parentPositionId = rows?.[0]?.parentPositionId as string | undefined;
	if (!parentPositionId) {
		throw new BadRequestException(
			"No approver is configured for the submitter position",
		);
	}

	if (approverPositionId !== parentPositionId) {
		throw new ForbiddenException(
			"You are not the designated approver for this amendment request",
		);
	}
}
