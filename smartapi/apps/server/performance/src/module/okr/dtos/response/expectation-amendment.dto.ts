import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { EAmendmentRequestStatus } from "@/so/utils/enums/performance/expectation-amendment.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ExpectationAmendmentResponseDto extends UserAuditResponseDto {
	@ApiProperty({
		format: "uuid",
		description: "Amendment request / grant id",
	})
	id: string;

	@ApiProperty({
		format: "uuid",
		description: "Closed leaf expectation this amendment reopens",
	})
	expectationId: string;

	@ApiProperty({
		format: "uuid",
		description: "Employee position that requested the amendment",
	})
	employeePositionId: string;

	@ApiProperty({
		description: "Justification provided by the requester",
	})
	reason: string;

	@ApiProperty({
		enum: EAmendmentRequestStatus,
		enumName: "EAmendmentRequestStatus",
		description:
			"pending = awaiting parent approval; approved = grant active until expiresAt; rejected / expired / revoked = cannot post",
		example: EAmendmentRequestStatus.PENDING,
	})
	status: EAmendmentRequestStatus;

	@ApiPropertyOptional({
		nullable: true,
		type: String,
		format: "date-time",
		description:
			"When status is approved, achievements may be posted on the original expectation until this timestamp (default 7 days from approval).",
		example: "2026-07-17T20:59:59.999Z",
	})
	expiresAt?: Date;

	@ApiPropertyOptional({
		nullable: true,
		format: "uuid",
		description: "Parent-position employeePosition that approved or rejected",
	})
	reviewedById?: string;

	@ApiPropertyOptional({
		nullable: true,
		type: String,
		format: "date-time",
		description: "When the request was approved or rejected",
	})
	reviewedAt?: Date;

	@ApiPropertyOptional({
		nullable: true,
		description: "Set when status is rejected",
	})
	rejectionRemark?: string;
}

export class ExpectationAmendmentListResponseDto {
	@ApiProperty({
		description: "Total matching rows (before pagination skip/take)",
		example: 3,
	})
	count: number;

	@ApiProperty({
		type: [ExpectationAmendmentResponseDto],
		description: "Page of amendment requests",
	})
	items: ExpectationAmendmentResponseDto[];
}
