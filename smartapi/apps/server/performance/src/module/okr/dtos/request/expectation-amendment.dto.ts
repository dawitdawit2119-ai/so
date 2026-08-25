import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	MaxLength,
} from "class-validator";

export class ExpectationAmendmentRequestDto {
	@ApiProperty({
		format: "uuid",
		description:
			"Closed leaf expectation to reopen (weekly/daily). Do not pass a parent monthly/yearly row.",
		example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
	})
	@IsUUID()
	@IsNotEmpty()
	expectationId: string;

	@ApiProperty({
		description:
			"Business justification for reopening the closed period. Shown to the parent-position approver.",
		example:
			"Work completed last week but could not be posted before the period closed.",
		maxLength: 2000,
	})
	@IsString()
	@IsNotEmpty()
	@MaxLength(2000)
	reason: string;
}

export class ExpectationAmendmentRejectDto {
	@ApiPropertyOptional({
		description: "Optional reason the amendment request was rejected",
		example:
			"Insufficient justification; please complete work in the current week.",
	})
	@IsString()
	@IsOptional()
	@MaxLength(2000)
	rejectionRemark?: string;
}
