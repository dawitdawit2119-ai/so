import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsDateString, IsOptional } from "class-validator";

export class ActiveWorkflowsCountDto {
	@ApiProperty({ example: 16 })
	myWorkflowsCount: number;

	@ApiProperty({ example: 0 })
	myUrgentWorkflowsCount: number;
}

export class RecordStatusCountsDto {
	@ApiProperty({ example: 17 })
	Approved: number;

	@ApiProperty({ example: 8 })
	TeamSignature: number;

	@ApiProperty({ example: 111 })
	Dispatched: number;

	@ApiProperty({ example: 1 })
	TeamRejected: number;

	@ApiProperty({ example: 19 })
	Submitted: number;

	@ApiProperty({ example: 15 })
	Adjustment: number;

	@ApiProperty({ example: 9 })
	Rejected: number;

	@ApiProperty({ example: 133 })
	Draft: number;
}

export class ApprovalStatusCountsDto {
	@ApiProperty({ example: 17 })
	send_back: number;

	@ApiProperty({ example: 144 })
	send_to_ro: number;

	@ApiProperty({ example: 26 })
	approve: number;

	@ApiProperty({ example: 7 })
	reject: number;
}

export class CollaborationCountDto {
	@ApiProperty({ example: 45 })
	signed: number;

	@ApiProperty({ example: 172 })
	draft: number;
}

export class IncomingStatusCountsDto {
	@ApiProperty({ example: 31 })
	re_assigned: number;

	@ApiProperty({ example: 89 })
	draft: number;

	@ApiProperty({ example: 9 })
	accepted: number;
}

export class IncomingStatusCountByPositionDto {
	@ApiProperty({ example: 10 })
	re_assigned: number;

	@ApiProperty({ example: 30 })
	draft: number;

	@ApiProperty({ example: 3 })
	accepted: number;
}

export class DashboardOkResponseDto {
	@ApiProperty({ type: ActiveWorkflowsCountDto })
	activeWorkflowsCount: ActiveWorkflowsCountDto;

	@ApiProperty({ type: RecordStatusCountsDto })
	recordStatusCounts: RecordStatusCountsDto;

	@ApiProperty({ type: ApprovalStatusCountsDto })
	approvalStatusCounts: ApprovalStatusCountsDto;

	@ApiProperty({ type: CollaborationCountDto })
	collaborationCount: CollaborationCountDto;

	@ApiProperty({ type: IncomingStatusCountsDto })
	incomingStatusCounts: IncomingStatusCountsDto;

	@ApiProperty({ type: IncomingStatusCountByPositionDto })
	incomingStatusCountByPosition: IncomingStatusCountByPositionDto;
}

export class RecordBoxCountDto {
	@ApiProperty({ example: "assigned" })
	status: string;

	@ApiProperty({ example: "internal" })
	recordTypeKey: string;

	@ApiProperty({ example: 107 })
	count: number;
}

export class GetDashboardForRODto {
	@ApiProperty({ type: RecordBoxCountDto })
	recordBoxCount: RecordBoxCountDto;
}

export class TabCountsDto {
	@ApiProperty({ example: { read: 832, unread: 243 } })
	incoming: { read: number; unread: number };

	@ApiProperty({ example: 1204 })
	outgoing: number;

	@ApiProperty({ example: 87 })
	approval: number;

	@ApiProperty({
		example: {
			toApprove: 12,
			underReview: 3,
			sent: 8,
			approved: 21,
			adjustment: 2,
			rejected: 1,
		},
		description:
			"Attachment-only request-form counts for actionable items and forms initiated by the current user",
	})
	formProcessor: {
		toApprove: number;
		underReview: number;
		sent: number;
		approved: number;
		adjustment: number;
		rejected: number;
	};

	@ApiProperty({
		example: {
			draft: 172,
			signed: 45,
			adjustment_requested: 3,
			rejected: 1,
			skipped: 0,
		},
	})
	collaboration: Record<string, number>;

	@ApiProperty({
		example: {
			external: 3414,
			internal: { draft: 2343, assigned: 432, re_assigned: 2432 },
		},
	})
	pendingForDispatch: {
		external: number;
		internal: Record<string, number>;
	};

	@ApiProperty({ example: 91 })
	dispatchedOutgoing: number;

	@ApiProperty({ example: { assigned: 12, not_assigned: 27 } })
	allIncoming: Record<string, number>;
}
export class RoDashboardQueryParamsDto {
	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2025-01-01",
	})
	@IsOptional()
	@IsDateString()
	fromDate?: string;

	@ApiPropertyOptional({
		type: String,
		format: "date",
		example: "2025-12-31",
	})
	@IsOptional()
	@IsDateString()
	toDate?: string;
}
