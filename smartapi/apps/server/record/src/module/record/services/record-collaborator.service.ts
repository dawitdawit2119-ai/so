import {
	Injectable,
	NotFoundException,
	ForbiddenException,
	BadRequestException,
} from "@nestjs/common";
import { RecordCollaboratorRepository } from "../repositories/record-collaborator.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ESignStatus } from "@/so/utils/enums/statuses/sign-status.enum";
import {
	ERecordType,
	ERecordInitiation,
} from "@/so/utils/enums/statuses/record-type.enum";
import { RecordService } from "./record.service";
import {
	ForceSendToRoDto,
	RecordCollaboratorQueryParamsDto,
	SignRecordDto,
	UpdateAndSignCollaborationDto,
} from "../dtos/record-collaborator.dto";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { OutgoingInstanceService } from "src/module/workflow/services/outgoing-instance.service";
import { EntityManager } from "typeorm";
import { TRecordMetadata } from "@/so/utils/types/record/record-metadata.type";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class RecordCollaboratorService extends TExtraCrudService<RecordCollaborator> {
	constructor(
		private readonly recordCollaboratorRepository: RecordCollaboratorRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly recordService: RecordService,
		private readonly outgoingWorkflowService: OutgoingInstanceService,
		private readonly transactionService: TransactionService,
		private readonly notificationEventService: NotificationEventService,
	) {
		super(recordCollaboratorRepository, rmsRMQClient);
	}

	async getTeamAssignedRecords(
		user: TCurrentUser,
		query: QueryParamsDto<RecordCollaborator>,
		collaboratorQuery: RecordCollaboratorQueryParamsDto,
	) {
		return await this.recordCollaboratorRepository.getTeamAssignedRecords(
			user.employee.position.employeePositionId,
			query,
			collaboratorQuery,
		);
	}

	async forceDispatch(recordId: string, user: TCurrentUser): Promise<void> {
		await this.transactionService.executeInTransaction(async (queryRunner) => {
			const collab = await this._prepareInitiatorForcedTeamCollaboratorSkip(
				queryRunner.manager,
				recordId,
				user,
			);

			await this._continueWorkflowAfterAllApproved(
				queryRunner.manager,
				collab,
				user,
			);
		});
	}

	async forceSendToRO(dto: ForceSendToRoDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				await this._prepareInitiatorForcedTeamCollaboratorSkip(
					queryRunner.manager,
					dto.recordId,
					user,
				);

				return await this.recordService.submitAndSendToRO({
					recordId: dto.recordId,
					sendToRODto: dto.submitDto,
					user,
					manager: queryRunner.manager,
				});
			},
		);
	}

	async acceptCollaborationAndSign(
		itemData: SignRecordDto,
		user: TCurrentUser,
	) {
		switch (itemData.signStatus) {
			case ESignStatus.SIGNED:
				return await this.signCollaboration(itemData, user);
			case ESignStatus.ADJUSTMENT_REQUESTED:
				return await this.requestAdjustmentOnCollaboration(itemData, user);
			case ESignStatus.REJECTED:
				return await this.rejectCollaboration(itemData, user);
		}
	}

	async updateAndSignCollaboration(
		recordId: string,
		dto: UpdateAndSignCollaborationDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const record = await this.recordService.update(
					recordId,
					dto.updateDto,
					user,
					queryRunner.manager,
				);
				const collaborator =
					await this.recordCollaboratorRepository.getCollaboratorByRecordAndUser(
						queryRunner.manager,
						recordId,
						user.id,
					);

				if (!collaborator) {
					throw new NotFoundException(
						"record_assigned_for_collaboration_not_found",
					);
				}

				await this.signCollaborationWithManager(
					queryRunner.manager,
					{
						collabId: collaborator.id,
						signStatus: ESignStatus.SIGNED,
						signatureId: dto.signatureId,
						comment: dto.comment,
					},
					user,
				);

				return record;
			},
		);
	}

	private async _prepareInitiatorForcedTeamCollaboratorSkip(
		manager: EntityManager,
		recordId: string,
		user: TCurrentUser,
	): Promise<RecordCollaborator> {
		const collab =
			await this.recordCollaboratorRepository.getCollaboratorByRecordAndUser(
				manager,
				recordId,
				user.id,
			);

		if (!collab) {
			throw new NotFoundException(
				"Collaborator record not found for this user",
			);
		}

		if (collab.record.initiationType !== ERecordInitiation.TEAM) {
			throw new BadRequestException(
				"Record was not initiated as a team record",
			);
		}

		if (
			collab.record.initiatorId !== user.employee.position.employeePositionId
		) {
			throw new ForbiddenException(
				"Only the initiator can force-dispatch this record",
			);
		}

		await this.recordCollaboratorRepository.updateCollaboratorSignStatusOnForceDispatch(
			manager,
			recordId,
		);

		return collab;
	}

	private async _continueWorkflowAfterAllApproved(
		manager: EntityManager,
		signedRecord: RecordCollaborator,
		user: TCurrentUser,
	): Promise<void> {
		if (signedRecord.record.recordTypeKey === ERecordType.DIRECT) {
			await this.outgoingWorkflowService._directDispatchFromTeamApproval(
				signedRecord.recordId,
				user,
				manager,
			);
			return;
		}

		if (
			signedRecord.record.withOwnStamp === false &&
			signedRecord.record.metadata
		) {
			const recordMetadata: TRecordMetadata = signedRecord.record.metadata;
			await this.handleRecordSubmissionToRoByTeamMember(
				manager,
				signedRecord.recordId,
				{
					employeePositionId: recordMetadata.employeePositionId,
					delegateeEmployeePositionId: recordMetadata.isDelegate
						? recordMetadata.delegateeEmployeePositionId
						: undefined,
					positionId: recordMetadata.positionId,
					isDelegate: recordMetadata.isDelegate,
					delegatorEmployeePositionId:
						recordMetadata.delegatorEmployeePositionId,
					positionName: recordMetadata.positionName,
				},
			);
			return;
		}

		await this.recordService.submitRecord({
			recordId: signedRecord.recordId,
			user,
			manager,
			isFromTeam: true,
		});
	}

	async signCollaboration(itemData: SignRecordDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				return await this.signCollaborationWithManager(
					queryRunner.manager,
					itemData,
					user,
				);
			},
		);
	}

	private async signCollaborationWithManager(
		manager: EntityManager,
		itemData: SignRecordDto,
		user: TCurrentUser,
	): Promise<void> {
		const signedRecord = await this.recordCollaboratorRepository.signTeamRecord(
			manager,
			itemData,
			user,
		);
		const isAllApproved = await this.recordCollaboratorRepository.isAllApproved(
			manager,
			signedRecord.recordId,
		);
		const notificationRecord =
			await this.recordCollaboratorRepository.getRecordForCollaboratorSignedNotification(
				itemData.collabId,
			);
		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.RECORD_COLLABORATOR_SIGNED,
			user.employee.unitId,
			{ ...notificationRecord, user },
		);

		if (isAllApproved) {
			await this._continueWorkflowAfterAllApproved(manager, signedRecord, user);
		}
	}

	async rejectCollaboration(itemData: SignRecordDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const signedRecord =
					await this.recordCollaboratorRepository.signTeamRecord(
						queryRunner.manager,
						itemData,
						user,
					);

				const isAllApproved =
					await this.recordCollaboratorRepository.isAllApproved(
						queryRunner.manager,
						signedRecord.recordId,
					);
				const notificationRecord =
					await this.recordCollaboratorRepository.getRecordForCollaboratorSignedNotification(
						itemData.collabId,
					);
				await this.notificationEventService.sendNotification(
					queryRunner.manager,
					ENotificationEventKey.RECORD_COLLABORATOR_REJECTED,
					user.employee.unitId,
					{ ...notificationRecord, user },
				);

				if (!isAllApproved) {
					return;
				}

				await this._continueWorkflowAfterAllApproved(
					queryRunner.manager,
					signedRecord,
					user,
				);
			},
		);
	}

	async requestAdjustmentOnCollaboration(
		itemData: SignRecordDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(
			async (queryRunner) => {
				const collab = await this.recordCollaboratorRepository.findOne(
					itemData.collabId,
				);
				if (!collab) {
					throw new NotFoundException("record_collaboration_not_found");
				}

				if (collab.signStatus !== ESignStatus.DRAFT) {
					throw new NotFoundException("record_already_signed");
				}

				collab.signStatus = itemData.signStatus;
				collab.comment = itemData.comment;
				const now = new Date();

				collab.signedAt = now;
				collab.amharicSignedAt = await formatEthiopianDateAmharic(
					now.getTime(),
				);
				await this.recordService.revertFromTeamSignatureToDraft(
					collab.recordId,
					queryRunner.manager,
				);
				await safeSave(
					queryRunner.manager.getRepository(RecordCollaborator),
					{ id: collab.id },
					collab,
				);
				const notificationRecord =
					await this.recordCollaboratorRepository.getRecordForCollaboratorSignedNotification(
						itemData.collabId,
					);
				await this.notificationEventService.sendNotification(
					queryRunner.manager,
					ENotificationEventKey.RECORD_COLLABORATOR_REJECTED,
					user.employee.unitId,
					{ ...notificationRecord, user },
				);
			},
		);
	}

	async handleRecordSubmissionToRoByTeamMember(
		manager: EntityManager,
		recordId: string,
		recordMetadata: TRecordMetadata,
	) {
		const userContext = {
			employeePositionId: recordMetadata.employeePositionId,
			delegateeEmployeePositionId: recordMetadata.isDelegate
				? recordMetadata.delegatorEmployeePositionId
				: undefined,
			isDelegate: recordMetadata.isDelegate,
			positionId: recordMetadata.positionId,
			delegatorEmployeePositionId: recordMetadata.delegatorEmployeePositionId,
			positionName: recordMetadata.positionName,
		};

		await this.outgoingWorkflowService.handleRecordSubmissionCommon(
			manager,
			recordId,
			userContext,
			recordMetadata,
		);
	}
}
