import { Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { OutgoingInstanceRepository } from "../repositories/outgoing-instance.repository";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { RecordBoxRepository } from "../repositories/recordbox.repository";
import {
	AssignBranchRecordDto,
	AssignRecordDto,
	RespondToRecordBoxDto,
} from "../dtos/recordbox.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";

@Injectable()
export class RecordBoxService {
	constructor(
		private readonly outgoingInstanceRepository: OutgoingInstanceRepository,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly mailboxRepository: RecordBoxRepository,
		private readonly notificationService: NotificationService,
		private readonly notificationEventService: NotificationEventService,
		private readonly transactionService: TransactionService,
	) {}

	private async _assignRecordCore(
		payload: AssignRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const record = await this.mailboxRepository.assignRecord(
			payload,
			user,
			manager,
		);

		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.ASSIGN_RECORD,
			user.employee.unitId,
			{ ...record, assigner: user },
			user,
		);

		try {
			const notificationPayload = [
				...payload.positionIds.map((pos) => ({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: this.createApprovalNotification(
						record.content?.[0]?.subject,
						user.employee.position.name,
					),
					content: this.createApprovalNotification(
						record.content?.[0]?.subject,
						user.employee.position.name,
					),
					metadata: {
						recordType: record?.recordTypeKey,
						route: "Incoming",
					},
					positionId: pos,
					itemId: record.id,
					itemType: "Record",
				})),
				...payload.employeePositionIds.map((empPos) => ({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: this.createApprovalNotification(
						record.content?.[0]?.subject,
						user.employee.position.name,
					),
					content: this.createApprovalNotification(
						record.content?.[0]?.subject,
						user.employee.position.name,
					),
					metadata: {
						recordType: record?.recordTypeKey,
						route: "Incoming",
					},
					employeePositionId: empPos,
					itemId: record.id,
					itemType: "Record",
				})),
			];

			await this.notificationService.sendNotification(notificationPayload);
		} catch (error) {
			console.error("Error sending notification for assigned record:", error);
		}

		return record;
	}

	async assignRecord(payload: AssignRecordDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			return this._assignRecordCore(payload, user, qr.manager);
		});
	}

	async assignBranchRecord(dto: AssignBranchRecordDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const { positionIds, employeePositionIds } =
				await this.mailboxRepository.getReceiversFromRecord(
					dto.recordId,
					user.employee.unitId,
					qr.manager,
				);

			const payload: AssignRecordDto = {
				recordBoxId: dto.recordBoxId,
				recordId: dto.recordId,
				comment: dto.comment,
				positionIds,
				employeePositionIds,
			};

			return this._assignRecordCore(payload, user, qr.manager);
		});
	}

	async assignRecordWithManager(
		payload: AssignRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		return this._assignRecordCore(payload, user, manager);
	}

	async respondToRecordBox(payload: RespondToRecordBoxDto, user: TCurrentUser) {
		return await this.mailboxRepository.respondToRecordBox(payload, user);
	}

	private createApprovalNotification(
		subject: string,
		positionName: LocaleValidationDto,
	) {
		return {
			am: `አዲስ ደብዳቤ ከ${positionName?.am} ጉዳዩ፡ "${subject}" የሆነ ደርስዎታል። እባኮትን ይመልከቱ።`,
			en: `A new record from ${positionName?.en} issue titled '${subject}' has been assigned to you. Please review it.`,
		};
	}

	async getMyUnitBox(
		user: TCurrentUser,
		query: QueryParamsDto<RecordBox>,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findRecordsOnRecordBox(
			user.employee.unitId,
			query,
			recordQuery,
		);
	}
	async getOrganizationsUnitBox(
		unitId: string,
		query: QueryParamsDto<RecordBox>,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findRecordsOnRecordBox(
			unitId,
			query,
			recordQuery,
		);
	}

	async getMyUnitRecordBoxByRecordId(
		recordId: string,
		user: TCurrentUser,
		query: QueryParamsDto<RecordBox>,
	) {
		return await this.mailboxRepository.findByRecordIdAndUnitId(
			recordId,
			user.employee.unitId,
			query,
		);
	}

	async getRecordBoxSummary(
		unitId: string,
	): Promise<{ type: string; count: number }[]> {
		return await this.mailboxRepository.getRecordBoxSummary(unitId);
	}
}
