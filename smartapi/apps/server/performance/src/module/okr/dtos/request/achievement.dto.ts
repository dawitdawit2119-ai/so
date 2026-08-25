import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateIf,
} from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";

export class AchievementRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty({
		description: "Achievement value to post against the leaf expectation",
		example: 5,
		minimum: 0,
	})
	@IsNumber()
	@Min(0)
	value: number;

	@ApiPropertyOptional({
		format: "uuid",
		description:
			"Leaf expectation id. Required unless additionalTaskId is set. For closed periods, an approved expectation amendment grant must be active for this expectation.",
		example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
	})
	@IsUUID()
	@ValidateIf((dto) => !dto.additionalTaskId)
	@IsNotEmpty()
	expectationId?: string;

	@ApiPropertyOptional({
		format: "uuid",
		description:
			"Additional task id. Required unless expectationId is set. Mutually exclusive with expectationId.",
	})
	@IsUUID()
	@ValidateIf((dto) => !dto.expectationId)
	@IsNotEmpty()
	additionalTaskId?: string;

	@ApiPropertyOptional({
		description: "Optional note for this achievement entry",
		example: "Completed customer onboarding batch",
	})
	@IsString()
	@IsOptional()
	remark?: string;

	@ApiPropertyOptional({
		description:
			"Required on the first achievement that would push the parent container over its capped target; stored on the expectation",
	})
	@IsString()
	@IsOptional()
	overachievementRemark?: string;

	@ApiPropertyOptional({
		description:
			"When true, excess above the weekly target is credited toward month/year rollups as transferred work, not over-achievement",
		default: false,
	})
	@IsBoolean()
	@IsOptional()
	taskTransfer?: boolean;

	/** Set server-side from the expectation; not accepted from clients. */
	detailTaskId?: string;

	/** Set server-side from the current user; not accepted from clients. */
	employeePositionId: string;
}
