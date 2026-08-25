import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	CreateRecordReplyDto,
	UpdateRecordReplyDto,
} from "../dtos/record-reply.dto";
import { RecordReplyRepository } from "../repositories/record-reply.repository";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { RecordReply } from "@/so/entities/record/record/record-reply.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class RecordReplyService extends TExtraCrudService<RecordReply> {
	constructor(
		private readonly recordReplyRepository: RecordReplyRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly transactionService: TransactionService,
		private readonly fileUploadService: FileUploadService,
	) {
		super(recordReplyRepository, rmsRMQClient);
	}

	async findAll(
		parentId: string,
		query: QueryParamsDto<RecordReply>,
	): Promise<{ count: number; items: any[] }> {
		const { count, items } = await this.recordReplyRepository.findAll(
			parentId,
			query,
		);

		const itemsWithPresigned = await Promise.all(
			items.map(async (reply) => ({
				...reply,
				attachment: reply.attachment
					? await this.presignAttachment(reply.attachment)
					: null,
			})),
		);

		return { count, items: itemsWithPresigned };
	}

	async create(payload: CreateRecordReplyDto, user: TCurrentUser) {
		const comment = payload.comment?.trim() || null;
		const attachment = payload.attachment ?? null;
		if (!comment && !attachment) {
			throw new BadRequestException("comment_or_attachment_required");
		}

		if (attachment && !attachment.bucket) {
			throw new BadRequestException("file_not_uploaded");
		}

		return await this.transactionService.executeInTransaction(async (qr) => {
			const record = await this.recordReplyRepository.findRecordForReply(
				payload.recordId,
				qr.manager,
			);

			if (!record) {
				throw new BadRequestException("record_not_found");
			}

			const recordContent =
				await this.recordReplyRepository.findCurrentRecordContent(
					payload.recordId,
					qr.manager,
				);

			if (!recordContent) {
				throw new BadRequestException("record_content_not_found");
			}

			const employeePositionId = user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId;
			const delegatorEmployeePositionId = user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: null;

			const reply = await this.recordReplyRepository.createReply(qr.manager, {
				recordId: payload.recordId,
				recordContentId: recordContent.id,
				comment,
				employeePositionId,
				delegatorEmployeePositionId,
				positionId: user.employee.position.id,
				isWithDelegation: user.employee.position.isDelegate,
				attachment,
				uploadedSuccessfully: !attachment || !!attachment.bucket,
			});

			if (!reply) {
				throw new BadRequestException("reply_not_created");
			}

			return reply;
		});
	}

	async update(id: string, payload: UpdateRecordReplyDto, user: TCurrentUser) {
		const oldItem = await this.recordReplyRepository.findOne(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}

		const employeePositionId = user.employee.position.isDelegate
			? user.employee.position.delegatorId
			: user.employee.position.employeePositionId;

		if (oldItem.employeePositionId !== employeePositionId) {
			throw new BadRequestException("not_authorized_to_update_reply");
		}

		const comment =
			payload.comment !== undefined
				? payload.comment?.trim() || null
				: (oldItem.comment ?? null);
		const attachment =
			payload.attachment !== undefined
				? payload.attachment
				: (oldItem.attachment ?? null);

		if (!comment && !attachment) {
			throw new BadRequestException("comment_or_attachment_required");
		}

		if (attachment && !attachment.bucket) {
			throw new BadRequestException("file_not_uploaded");
		}

		return await this.transactionService.executeInTransaction((qr) =>
			this.recordReplyRepository.updateReply(qr.manager, id, {
				comment,
				attachment,
				uploadedSuccessfully: !attachment || !!attachment.bucket,
			}),
		);
	}

	async getByRecordId(recordId: string) {
		const replies = await this.recordReplyRepository.findByRecordId(recordId);
		const items = await Promise.all(
			replies.map(async (reply) => {
				return {
					...reply,
					attachment: reply.attachment
						? await this.presignAttachment(reply.attachment)
						: null,
				};
			}),
		);
		return { count: items.length, items };
	}

	getUploadKey(fileInfo: MinioFileOptions) {
		return this.fileUploadService.getFileUploadKey(
			fileInfo,
			EMinioBucket.ATTACHMENTS,
		);
	}

	private async presignAttachment(fileInfo: MinioFileOptions) {
		if (!fileInfo?.bucket) {
			return { fileInfo };
		}
		const { fileInfo: info, presigned } =
			await this.fileUploadService.getDownloadPresigned(fileInfo);
		return { fileInfo: info, presigned };
	}
}
