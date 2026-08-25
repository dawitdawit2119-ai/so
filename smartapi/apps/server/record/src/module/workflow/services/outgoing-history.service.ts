import { Injectable } from "@nestjs/common";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { OutgoingHistoryRepository } from "../repositories/outgoing-history.repository";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { Record as R } from "@/so/entities/record/record/record.entity";

@Injectable()
export class OutgoingHistoryService {
	constructor(
		private readonly outgoingHistoryRepository: OutgoingHistoryRepository,
		private readonly findRecordRepository: FindRecordRepository,
	) {}

	async getMyApprovedRecords(
		user: TCurrentUser,
		queryObj: QueryParamsDto<OutgoingHistory>,
		action: ERecordWorkflowAction,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findMyApprovedRecords(
			user.employee.position.employeePositionId,
			user.employee.position.id,
			queryObj,
			action,
			recordQuery,
		);
	}

	async getMyRecordApprovalsV2(
		user: TCurrentUser,
		queryObj: QueryParamsDto<R>,
		action: ERecordWorkflowAction | undefined,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findMyApprovedRecordsV2(
			user.employee.position.employeePositionId,
			user.employee.position.id,
			queryObj,
			action,
			recordQuery,
		);
	}

	async getMyOutgoingHistoriesForRecord(
		user: TCurrentUser,
		recordId: string,
		queryObj: QueryParamsDto<OutgoingHistory>,
	) {
		return await this.findRecordRepository.findMyOutgoingHistoriesForRecord(
			recordId,
			user.employee.position.employeePositionId,
			user.employee.position.id,
			queryObj,
		);
	}

	async getRecordOutgoingHistory(
		recordId: string,
		queryObj: QueryParamsDto<OutgoingHistory>,
	) {
		return await this.outgoingHistoryRepository.getRecordOutgoingHistory({
			recordId,
			queryObj,
		});
	}
}
