import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { EAchievementStatus } from "@/so/utils/enums/performance/achievement.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class AchievementResponseDto extends UserAuditResponseDto {
	@ApiProperty({ format: "uuid" })
	id: string;

	@ApiPropertyOptional({ format: "uuid" })
	detailTaskId?: string;

	@ApiPropertyOptional({
		format: "uuid",
		description: "Leaf expectation this achievement was posted against",
	})
	expectationId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	additionalTaskId?: string;

	@ApiProperty({ format: "uuid" })
	employeePositionId: string;

	@ApiProperty({ example: 5 })
	value: number;

	@ApiPropertyOptional()
	remark?: string;

	@ApiProperty({
		description:
			"When true, excess was treated as transferred work toward parent rollups",
	})
	taskTransfer: boolean;

	@ApiProperty({
		description: "Computed transfer amount when taskTransfer is true",
		example: 0,
	})
	transferAmount: number;

	@ApiProperty({
		enum: EAchievementStatus,
		enumName: "EAchievementStatus",
		description:
			"pending → awaiting parent approval; approved → included in rollups; rejected → no rollup impact. Amended late posts still use these statuses (see amendmentId).",
		example: EAchievementStatus.PENDING,
	})
	status: EAchievementStatus;

	@ApiPropertyOptional({ nullable: true, format: "uuid" })
	reviewedById?: string;

	@ApiPropertyOptional({
		nullable: true,
		type: String,
		format: "date-time",
	})
	reviewedAt?: Date;

	@ApiPropertyOptional({ nullable: true })
	rejectionRemark?: string;

	@ApiPropertyOptional({
		nullable: true,
		format: "uuid",
		description:
			"When set, this achievement was posted under an approved expectation amendment on a closed period. Treat as amended; status remains pending/approved/rejected.",
		example: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
	})
	amendmentId?: string;
}
