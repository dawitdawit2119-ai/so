import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { RecordReply } from "@/so/entities/record/record/record-reply.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Record } from "@/so/entities/record/record/record.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { safeSave } from "@/so/modules/mezgeb";
import type {
	CreateRecordReplyData,
	UpdateRecordReplyData,
} from "../types/record-reply.type";

const replyRelations = {
	employeePosition: { employee: true, position: true },
	delegatedEmployeePosition: { employee: true, position: true },
	position: true,
} as const;

@Injectable()
export class RecordReplyRepository extends TExtraCrudRepository<RecordReply> {
	constructor(
		@InjectRepository(RecordReply)
		private readonly recordReplyRepository: Repository<RecordReply>,
	) {
		super(recordReplyRepository, "recordId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<RecordReply>,
		manager?: EntityManager,
	): Promise<{ count: number; items: RecordReply[] }> {
		const repo = manager
			? manager.getRepository(RecordReply)
			: this.recordReplyRepository;

		const [items, count] = await repo.findAndCount({
			where: { recordId: parentId },
			relations: replyRelations,
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			order: query?.order ?? { createdAt: "ASC" },
		});

		return { count, items };
	}

	findByRecordId(recordId: string) {
		return this.recordReplyRepository.find({
			where: { recordId },
			relations: replyRelations,
			order: { createdAt: "ASC" },
		});
	}

	findRecordForReply(recordId: string, manager: EntityManager) {
		return manager.getRepository(Record).findOne({
			where: { id: recordId },
			select: { id: true },
		});
	}

	findCurrentRecordContent(recordId: string, manager: EntityManager) {
		return manager.getRepository(RecordContent).findOne({
			where: { recordId, isCurrent: true },
			select: { id: true, recordId: true },
		});
	}

	async createReply(manager: EntityManager, data: CreateRecordReplyData) {
		const reply = manager.getRepository(RecordReply).create({
			recordId: data.recordId,
			recordContentId: data.recordContentId,
			comment: data.comment ?? null,
			employeePositionId: data.employeePositionId,
			delegatorEmployeePositionId: data.delegatorEmployeePositionId ?? null,
			positionId: data.positionId,
			isWithDelegation: data.isWithDelegation,
			attachment: data.attachment ?? null,
			uploadedSuccessfully: data.uploadedSuccessfully,
		});

		await manager.getRepository(RecordReply).insert(reply);
		if (!reply.id) {
			return null;
		}

		return this.findReplyById(manager, reply.id);
	}

	async updateReply(
		manager: EntityManager,
		id: string,
		data: UpdateRecordReplyData,
	) {
		await safeSave<RecordReply>(
			manager.getRepository(RecordReply),
			{ id },
			data,
		);
		return this.findReplyById(manager, id);
	}

	private findReplyById(manager: EntityManager, id: string) {
		return manager.getRepository(RecordReply).findOne({
			where: { id },
			relations: replyRelations,
		});
	}
}
