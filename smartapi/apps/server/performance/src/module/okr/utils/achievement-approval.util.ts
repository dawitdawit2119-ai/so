import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { EAchievementStatus } from "@/so/utils/enums/performance/achievement.enum";
import { BadRequestException, ForbiddenException } from "@nestjs/common";
import { DataSource } from "typeorm";

export async function assertAchievementApprover(
	dataSource: DataSource,
	achievement: Achievement,
	approverPositionId: string,
	approverEmployeePositionId: string,
): Promise<void> {
	if (achievement.employeePositionId === approverEmployeePositionId) {
		throw new ForbiddenException("You cannot approve your own achievement");
	}

	const submitterPositionId = achievement.employeePosition?.positionId;
	if (!submitterPositionId) {
		throw new BadRequestException("Submitter position not found");
	}

	const rows = await dataSource.query(
		`SELECT parent_position_id AS "parentPositionId"
		 FROM iam.positions
		 WHERE id = $1 AND deleted_at IS NULL`,
		[submitterPositionId],
	);
	const parentPositionId = rows?.[0]?.parentPositionId as string | undefined;
	if (!parentPositionId) {
		throw new BadRequestException(
			"No approver is configured for the submitter position",
		);
	}

	if (approverPositionId !== parentPositionId) {
		throw new ForbiddenException(
			"You are not the designated approver for this achievement",
		);
	}
}

export function assertAchievementPendingReview(
	achievement: Pick<Achievement, "status">,
): void {
	if (achievement.status !== EAchievementStatus.PENDING) {
		throw new BadRequestException("Achievement is not pending approval");
	}
}

export function assertAchievementOwnedBySubmitter(
	achievement: Pick<Achievement, "employeePositionId">,
	employeePositionId: string,
): void {
	if (achievement.employeePositionId !== employeePositionId) {
		throw new ForbiddenException(
			"You can only modify achievements you submitted",
		);
	}
}

export function assertAchievementEditableBySubmitter(
	achievement: Pick<Achievement, "status" | "employeePositionId">,
	employeePositionId: string,
): void {
	assertAchievementOwnedBySubmitter(achievement, employeePositionId);
	if (
		achievement.status !== EAchievementStatus.PENDING &&
		achievement.status !== EAchievementStatus.REJECTED
	) {
		throw new BadRequestException(
			"Only pending or rejected achievements can be edited",
		);
	}
}
