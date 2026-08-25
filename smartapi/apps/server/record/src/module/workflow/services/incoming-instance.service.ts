import { Injectable } from "@nestjs/common";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	AssignCCRecordDto,
	AttachSealAndAssignDto,
	ReAssignRecordDto,
	RespondTOIncomingInstanceDto,
} from "../dtos/recordbox.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IncomingInstanceRepository } from "../repositories/incoming-instance.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	EIncomingWorkflowStatus,
	ERecordCCStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { Record as R } from "@/so/entities/record/record/record.entity";
import { RecordBoxRepository } from "../repositories/recordbox.repository";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import axios from "axios";

@Injectable()
export class IncomingInstanceService {
	constructor(
		private readonly incomingInstanceRepository: IncomingInstanceRepository,
		private readonly transactionRepository: TransactionService,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly recordBoxRepository: RecordBoxRepository,
		private readonly notificationService: NotificationService,
		private readonly notificatonEventService: NotificationEventService,
	) {}

	async getMyCCs(payload: {
		user: TCurrentUser;
		query: QueryParamsDto<IncomingInstance>;
		// status?: EIncomingWorkflowStatus;
		recordTypeKey?: ERecordType[];
		hasSeen?: boolean;
		recordQuery: RecordQueryParamsDto;
	}) {
		return await this.incomingInstanceRepository.getMyIncomingCCs({
			positionId: payload.user.employee.position.id,
			employeePositionId: payload.user.employee.position.isDelegate
				? payload.user.employee.position?.delegatorId
				: payload.user.employee.position?.employeePositionId,
			query: payload.query,
			// status: payload.status,
			recordTypeKey: payload.recordTypeKey,
			hasSeen: payload.hasSeen,
			user: payload.user,
			recordQuery: payload.recordQuery,
		});
	}

	async getMyParentCCs(payload: {
		user: TCurrentUser;
		query: QueryParamsDto<IncomingInstance>;
		// status?: EIncomingWorkflowStatus;
		recordTypeKey?: ERecordType[];
		hasSeen?: boolean;
		recordQuery: RecordQueryParamsDto;
	}) {
		return await this.incomingInstanceRepository.getMyIncomingCCs({
			positionId: payload.user.employee.position.parentPositionId,
			employeePositionId: undefined,
			query: payload.query,
			// status: payload.status,
			recordTypeKey: payload.recordTypeKey,
			hasSeen: payload.hasSeen,
			user: payload.user,
			recordQuery: payload.recordQuery,
		});
	}

	async getMyInstances(payload: {
		user: TCurrentUser;
		query: QueryParamsDto<IncomingInstance>;
		recordQuery: RecordQueryParamsDto;
		status?: EIncomingWorkflowStatus;
		recordTypeKey?: ERecordType[];
	}) {
		return await this.findRecordRepository.getMyIncomingInstances({
			positionId: payload.user.employee.position.id,
			empPositionId: payload.user.employee.position.employeePositionId,
			query: payload.query,
			status: payload.status,
			recordTypeKey: payload.recordTypeKey,
			recordQuery: payload.recordQuery,
			user: payload.user,
		});
		// return await this.incomingInstanceRepository.getMyIncomingInstances({
		// 	positionId: payload.user.employee.position.id,
		// 	empPositionId: payload.user.employee.position.employeePositionId,
		// 	query: payload.query,
		// 	status: payload.status,
		// 	recordTypeKey: payload.recordTypeKey,
		// 	recordQuery: payload.recordQuery,
		// });
	}

	async getMyInstancesV2(payload: {
		user: TCurrentUser;
		query: QueryParamsDto<R>;
		recordQuery: RecordQueryParamsDto;
		status?: EIncomingWorkflowStatus;
		recordTypeKey?: ERecordType[];
	}) {
		return await this.findRecordRepository.getMyIncomingInstancesV2({
			positionId: payload.user.employee.position.id,
			empPositionId: payload.user.employee.position.employeePositionId,
			query: payload.query,
			status: payload.status,
			recordTypeKey: payload.recordTypeKey,
			recordQuery: payload.recordQuery,
			user: payload.user,
		});
	}

	async getMyParentPositionInstances(payload: {
		user: TCurrentUser;
		query: QueryParamsDto<IncomingInstance>;
		recordQuery: RecordQueryParamsDto;
		status?: EIncomingWorkflowStatus;
		recordTypeKey?: ERecordType[];
	}) {
		return await this.findRecordRepository.getMyIncomingInstances({
			positionId: payload.user.employee.position.parentPositionId,
			empPositionId: undefined,
			query: payload.query,
			status: payload.status,
			recordTypeKey: payload.recordTypeKey,
			recordQuery: payload.recordQuery,
			user: payload.user,
		});
		// return await this.incomingInstanceRepository.getMyIncomingInstances({
		// 	positionId: payload.user.employee.position.id,
		// 	empPositionId: payload.user.employee.position.employeePositionId,
		// 	query: payload.query,
		// 	status: payload.status,
		// 	recordTypeKey: payload.recordTypeKey,
		// 	recordQuery: payload.recordQuery,
		// });
	}

	async getMyParentPositionInstancesV2(payload: {
		user: TCurrentUser;
		query: QueryParamsDto<R>;
		recordQuery: RecordQueryParamsDto;
		status?: EIncomingWorkflowStatus;
		recordTypeKey?: ERecordType[];
	}) {
		return await this.findRecordRepository.getMyIncomingInstancesV2({
			positionId: payload.user.employee.position.parentPositionId,
			empPositionId: undefined,
			query: payload.query,
			status: payload.status,
			recordTypeKey: payload.recordTypeKey,
			recordQuery: payload.recordQuery,
			user: payload.user,
		});
	}

	async assignCCRecord(payload: AssignCCRecordDto, user: TCurrentUser) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const recordCC = await this.incomingInstanceRepository.getRecordCC(
				payload.recordCCId,
				payload.recordId,
				user,
				qr.manager,
			);

			await this.incomingInstanceRepository.updateRecordCCStatus(
				payload.recordCCId,
				ERecordCCStatus.ASSIGNED,
				qr.manager,
			);

			const { empPosition } =
				await this.recordBoxRepository.createIncomingInstances(
					qr.manager,
					user,
					{
						assigneeEmployees: payload.positions
							.map((p) => p.employeePositionId)
							.filter(Boolean),
						assigneePositions: payload.positions
							.map((p) => {
								if (p.positionId && !p.employeePositionId) {
									return p.positionId;
								}
							})
							.filter(Boolean),
						assignerId: user.employee.position.employeePositionId,
						assignerPositionId: user.employee.position.id,
						recordId: payload.recordId,
						recordCCId: payload.recordCCId,
						comment: payload.comment,
					},
				);

			await this.incomingInstanceRepository.addRecordViewerOnAssign(
				payload,
				empPosition,
				qr.manager,
			);

			await this.sendAssignmentNotification(
				{
					positions: payload.positions,
					recordId: payload.recordId,
					comment: payload.comment,
				},
				user,
			);
		});
	}

	async reAssignRecord(payload: ReAssignRecordDto, user: TCurrentUser) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const incomingInstances =
				await this.incomingInstanceRepository.reassignIncomingRecord(
					payload,
					user,
					qr.manager,
				);

			await this.incomingInstanceRepository.addRecordViewerOnAssign(
				payload,
				incomingInstances.employeePositions,
				qr.manager,
			);

			await this.notificatonEventService.sendNotification(
				qr.manager,
				ENotificationEventKey.RE_ASSIGN_RECORD,
				user.employee.unitId,
				{ ...incomingInstances, assigner: user },
			);

			await this.sendAssignmentNotification(payload, user);
		});
	}

	private async sendAssignmentNotification(
		payload: ReAssignRecordDto,
		user: TCurrentUser,
	) {
		try {
			const content =
				await this.incomingInstanceRepository.getRecordForNotification(
					payload.recordId,
				);

			const notificationPayload = [
				...payload.positions.map((pos) => ({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: this.createApprovalNotification(
						content.subject,
						user.employee.position.name,
					),
					content: this.createApprovalNotification(
						content.subject,
						user.employee.position.name,
					),
					positionId: pos.positionId,
					employeePositionId: pos.employeePositionId,
					metadata: {
						recordType: content?.record?.recordTypeKey,
						route: "Incoming",
					},
					itemId: payload.recordId,
					itemType: "Record",
				})),
			];

			this.notificationService.sendNotification(notificationPayload);
		} catch (error) {
			console.error(
				"Error sending notification for re-assigned record:",
				error,
			);
		}
	}

	async respondToIncomingInstance(
		payload: RespondTOIncomingInstanceDto,
		user: TCurrentUser,
	) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const instance =
				await this.incomingInstanceRepository.respondToIncomingInstance(
					payload,
					user,
					qr.manager,
				);

			if (instance.record.isDelegation) {
				await this.respondToDelegation(instance, user, payload);
			}
		});
	}

	private async respondToDelegation(
		myInst: IncomingInstance,
		user: TCurrentUser,
		payload: RespondTOIncomingInstanceDto,
	) {
		const baseUrl =
			process.env.IAM_SERVICE_URL ??
			process.env.IAM_BASE_URL ??
			"http://iam-dev.smart.aaca.gov.et/api/";

		await axios.post(
			`${baseUrl.replace(/\/$/, "")}/employee-positions/accept-delegation`,
			{
				recordId: myInst.record.id,
				delegateEmployeePositionId: user.employee.position.employeePositionId,
				status: payload.status,
			},
			{
				headers: {
					"x-api-key": process.env.API_KEY,
				},
			},
		);
	}

	async getChildInstances(
		incomingInstanceId: string,
		query: QueryParamsDto<IncomingInstance>,
	) {
		return await this.incomingInstanceRepository.getChildInstances(
			incomingInstanceId,
			query,
		);
	}

	async getRootInstancesByRecordId(
		recordId: string,
		query: QueryParamsDto<IncomingInstance>,
	) {
		return await this.incomingInstanceRepository.getRootInstancesByRecordId(
			recordId,
			query,
		);
	}

	async getMovementSlip(recordId: string, user?: TCurrentUser) {
		return await this.incomingInstanceRepository.getMovementSlip(recordId);
	}

	async getRecordStatusReport(recordId: string, user?: TCurrentUser) {
		return await this.incomingInstanceRepository.getRecordStatusReport(
			recordId,
		);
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

	async findRecordByIncomingInstance(id: string, user?: TCurrentUser) {
		return await this.incomingInstanceRepository.findOneByIncomingInstance(id);
	}

	async getCCStatusCounts(user: TCurrentUser) {
		return await this.incomingInstanceRepository.getCCStatusCounts(user);
	}

	async getForYourReferenceCCStatusCounts(user: TCurrentUser) {
		return await this.incomingInstanceRepository.getForYourReferenceCCStatusCounts(
			user,
		);
	}
}
