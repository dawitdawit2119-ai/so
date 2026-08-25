import { IncomingInstanceComments } from "@/so/entities/record/workflow/incoming-instance-comments.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { IncomingInstanceCommentsRepository } from "../repositories/incoming-instance-comments.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateIncomingInstanceCommentsDto } from "../dtos/incoming-instance-comments.dto";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { ENotificationChannel } from "@/so/utils/enums/notification-channel.enum";
import { QueryRunner } from "typeorm";

@Injectable()
export class IncomingInstanceCommentsService extends TExtraCrudService<IncomingInstanceComments> {
	constructor(
		private readonly incomingInstanceCommentsRepository: IncomingInstanceCommentsRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private transactionService: TransactionService,
		private readonly notificationService: NotificationService,
	) {
		super(incomingInstanceCommentsRepository, rmsRMQClient);
	}

	async create(
		itemData: CreateIncomingInstanceCommentsDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			itemData.commentorId = user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId;
			itemData.delegateCommenterId = user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: null;

			const resp = await this.incomingInstanceCommentsRepository.create(
				itemData,
				qr.manager,
			);
			await this.incomingInstanceCommentsRepository.updateLatestRemarkAt(
				itemData.incomingInstanceId,
				new Date(),
				qr.manager,
			);

			await this.incomingInstanceCommentsRepository.auditRecordUpdatedAt(
				itemData.incomingInstanceId,
				qr.manager,
			);

			await this.sendNotificationToActors(qr, itemData, user);

			return resp;
		});
	}

	private async sendNotificationToActors(
		qr: QueryRunner,
		itemData: CreateIncomingInstanceCommentsDto,
		user?: TCurrentUser,
	) {
		const instance = await qr.manager.getRepository(IncomingInstance).findOne({
			where: { id: itemData.incomingInstanceId },
			select: {
				assigneeId: true,
				assigneePositionId: true,
				assignerId: true,
				recordId: true,
				id: true,
				assignerPositionId: true,
			},
		});

		const isCommentorAssignee = instance.assigneeId
			? instance.assigneeId === itemData.commentorId
			: instance.assigneePositionId === user.employee.position.id;

		const recipient = isCommentorAssignee
			? {
					employeePositionId: instance.assignerId,
					positionId: instance.assignerPositionId,
				}
			: {
					employeePositionId: instance.assigneeId,
					positionId: instance.assigneePositionId,
				};

		const recipientEmployeePositionId = recipient.employeePositionId;
		const recipientPositionId = recipientEmployeePositionId
			? null
			: recipient.positionId;

		await this.notificationService.sendNotification(
			[
				recipientPositionId && {
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: { am: "አስተያየት ደርሷል", en: "New Remark" },
					content: {
						am: "ለተመራልዎት ደብዳቤ አስተያየት ደርሷል",
						en: "A remark has been added to your incoming record",
					},
					positionId: recipientPositionId,
					itemId: instance.recordId,
					itemType: "IncomingInstance",
					metadata: { route: "Incoming" },
				},
				recipientEmployeePositionId && {
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: { am: "አስተያየት ደርሷል", en: "New Remark" },
					content: {
						am: "ለተመራልዎት ደብዳቤ አስተያየት ደርሷል",
						en: "A remark has been added to your incoming record",
					},
					employeePositionId: recipientEmployeePositionId,
					itemId: instance.recordId,
					itemType: "IncomingInstance",
					metadata: { route: "Incoming" },
				},
			].filter(Boolean) as any[],
		);
	}

	async update(
		id: string,
		itemData: CreateIncomingInstanceCommentsDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const oldItem = await this.incomingInstanceCommentsRepository.findOne(id);
			if (!oldItem) {
				throw new BadRequestException("item_not_found");
			}
			const employeePositionId = user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId;

			const isInitiator = oldItem.commentorId === employeePositionId;

			if (!isInitiator) {
				throw new BadRequestException("not_authorized_to_update_comment");
			}

			const resp = await this.incomingInstanceCommentsRepository.update(
				id,
				itemData,
			);

			await this.incomingInstanceCommentsRepository.updateLatestRemarkAt(
				itemData.incomingInstanceId,
				new Date(),
				qr.manager,
			);

			await this.incomingInstanceCommentsRepository.auditRecordUpdatedAt(
				oldItem.incomingInstanceId,
				qr.manager,
			);
			return resp;
		});
	}

	async delete(id: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const oldItem = await this.incomingInstanceCommentsRepository.findOne(id);
			if (!oldItem) {
				throw new BadRequestException("item_not_found");
			}
			const employeePositionId = user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId;

			const isInitiator = this.isInitiator(oldItem, employeePositionId);

			if (!isInitiator) {
				throw new BadRequestException("not_authorized_to_delete_comment");
			}

			const resp = await this.incomingInstanceCommentsRepository.delete(id);

			await this.incomingInstanceCommentsRepository.updateLatestRemarkAt(
				oldItem.incomingInstanceId,
				new Date(),
				qr.manager,
			);

			await this.incomingInstanceCommentsRepository.auditRecordUpdatedAt(
				oldItem.incomingInstanceId,
				qr.manager,
			);
			return resp;
		});
	}

	private isInitiator(
		oldItem: IncomingInstanceComments,
		employeePositionId: string,
	) {
		return oldItem.commentorId === employeePositionId;
	}

	async getCommentsByRecord(
		recordId: string,
		query: QueryParamsDto<IncomingInstanceComments>,
	) {
		return this.incomingInstanceCommentsRepository.findCommentsByRecord(
			recordId,
			query,
		);
	}
}
