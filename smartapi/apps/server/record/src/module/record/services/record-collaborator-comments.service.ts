import { Inject, Injectable, BadRequestException } from "@nestjs/common";
import { RecordCollaboratorCommentsRepository } from "../repositories/record-collaborator-comments.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { RecordCollaboratorComments } from "@/so/entities/record/record/record-collaborator-comments.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	RecordStatusLabel,
	ERecordStatus,
} from "@/so/utils/enums/statuses/record-status.enum";

@Injectable()
export class RecordCollaboratorCommentsService extends TExtraCrudService<RecordCollaboratorComments> {
	constructor(
		private readonly recordCollaboratorCommentsRepository: RecordCollaboratorCommentsRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordCollaboratorCommentsRepository, rmsRMQClient);
	}

	async findAll(
		parentId: string,
		query: QueryParamsDto<RecordCollaboratorComments>,
	): Promise<{ count: number; items: RecordCollaboratorComments[] }> {
		return await this.recordCollaboratorCommentsRepository.findAllWithCollaboratorDetails(
			parentId,
			query,
		);
	}

	async findMyComments(
		recordContentId: string,
		user: TCurrentUser,
	): Promise<RecordCollaboratorComments[]> {
		return await this.recordCollaboratorCommentsRepository.findCommentsByRecordCollaborator(
			recordContentId,
			user,
		);
	}

	async create(itemData: any, user: TCurrentUser) {
		const employeePositionId = user.employee?.position?.employeePositionId;
		const allowedStatuses = [
			RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE],
			RecordStatusLabel[ERecordStatus.TEAM_REJECTED],
		];

		const [recordCollaboratorId, recordContentId, recordStatus] =
			await Promise.all([
				this.recordCollaboratorCommentsRepository.findRecordCollaboratorId(
					itemData.recordId,
					employeePositionId,
				),
				this.recordCollaboratorCommentsRepository.getCurrentRecordContentId(
					itemData.recordId,
				),
				this.recordCollaboratorCommentsRepository.getRecordStatus(
					itemData.recordId,
				),
			]);

		if (!recordCollaboratorId) {
			throw new BadRequestException("collaborator_not_found");
		}

		if (recordContentId === null) {
			throw new BadRequestException("record_content_not_found");
		}

		if (!recordStatus || !allowedStatuses.includes(recordStatus)) {
			throw new BadRequestException("record_status_not_allowed_for_comments");
		}

		itemData.recordCollaboratorId = recordCollaboratorId;
		itemData.recordContentId = recordContentId;
		return await this.recordCollaboratorCommentsRepository.create(itemData);
	}

	async update(id: string, itemData: any, user: TCurrentUser) {
		const oldItem = await this.recordCollaboratorCommentsRepository.findOne(id);
		if (!oldItem) {
			throw new BadRequestException("item_not_found");
		}

		const employeePositionId = user.employee?.position?.employeePositionId;
		const allowedStatuses = [
			RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE],
			RecordStatusLabel[ERecordStatus.TEAM_REJECTED],
		];

		const [recordCollaboratorId, recordContentId, recordStatus] =
			await Promise.all([
				this.recordCollaboratorCommentsRepository.findRecordCollaboratorId(
					oldItem.recordId,
					employeePositionId,
				),
				this.recordCollaboratorCommentsRepository.getCurrentRecordContentId(
					oldItem.recordId,
				),
				this.recordCollaboratorCommentsRepository.getRecordStatus(
					oldItem.recordId,
				),
			]);

		if (!recordCollaboratorId) {
			throw new BadRequestException("collaborator_not_found");
		}

		if (recordContentId === null) {
			throw new BadRequestException("record_content_not_found");
		}

		if (!recordStatus || !allowedStatuses.includes(recordStatus)) {
			throw new BadRequestException("record_status_not_allowed_for_comments");
		}

		itemData.recordCollaboratorId = recordCollaboratorId;
		itemData.recordContentId = recordContentId;
		return await this.recordCollaboratorCommentsRepository.update(id, itemData);
	}
}
