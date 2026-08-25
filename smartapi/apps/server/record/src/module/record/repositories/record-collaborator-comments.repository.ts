import { Injectable } from "@nestjs/common";
import { DataSource, Repository } from "typeorm";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { RecordCollaboratorComments } from "@/so/entities/record/record/record-collaborator-comments.entity";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class RecordCollaboratorCommentsRepository extends TExtraCrudRepository<RecordCollaboratorComments> {
	constructor(
		@InjectRepository(RecordCollaboratorComments)
		private readonly recordCollaboratorCommentsRepository: Repository<RecordCollaboratorComments>,
		@InjectDataSource() private readonly dataSource: DataSource,
	) {
		super(recordCollaboratorCommentsRepository, "recordCollaboratorId");
	}

	async findAllWithCollaboratorDetails(
		recordContentId: string,
		query?: QueryParamsDto<RecordCollaboratorComments>,
	): Promise<{ count: number; items: RecordCollaboratorComments[] }> {
		const qb = this.recordCollaboratorCommentsRepository
			.createQueryBuilder("rcc")
			.leftJoinAndSelect("rcc.recordCollaborator", "rc")
			.leftJoinAndSelect("rc.employeePosition", "ep")
			.leftJoinAndSelect("ep.employee", "emp")
			.where("rcc.recordContentId = :recordContentId", {
				recordContentId,
			})
			.select([
				"rcc.id",
				"rcc.recordId",
				"rcc.comment",
				"rcc.recordCollaboratorId",
				"rcc.recordContentId",
				"rcc.createdAt",
				"rcc.updatedAt",
				"rcc.amharicCreatedAt",
				"rcc.amharicUpdatedAt",
				"rc.id",
				"ep.id",
				"emp.id",
				"emp.name",
			]);

		if (query?.skip) {
			qb.skip(query.skip);
		}
		if (query?.take) {
			qb.take(query.take);
		}
		if (query?.order) {
			Object.entries(query.order).forEach(([field, direction]) => {
				qb.orderBy(`rcc.${field}`, direction as "ASC" | "DESC");
			});
		}

		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	async findCommentsByRecordCollaborator(
		recordContentId: string,
		user: TCurrentUser,
	): Promise<RecordCollaboratorComments[]> {
		return await this.recordCollaboratorCommentsRepository
			.createQueryBuilder("rcc")
			.leftJoin("rcc.recordCollaborator", "rc")
			.leftJoin("rc.employeePosition", "ep")
			.leftJoin("ep.employee", "emp")
			.where("rcc.recordContentId = :recordContentId", {
				recordContentId,
			})
			.andWhere("rc.employeePositionId = :employeePositionId", {
				employeePositionId: user.employee?.position?.employeePositionId,
			})
			.select([
				"rcc.id",
				"rcc.comment",
				"rcc.createdAt",
				"rcc.updatedAt",
				"rcc.amharicCreatedAt",
				"rcc.amharicUpdatedAt",
				"ep.id",
				"emp.id",
				"emp.name",
			])
			.orderBy("rcc.createdAt", "DESC")
			.getMany();
	}

	async getCurrentRecordContentVersion(
		recordId: string,
	): Promise<number | null> {
		const recordContent = await this.dataSource
			.getRepository(RecordContent)
			.findOne({
				where: {
					recordId,
				},
				order: {
					version: "DESC",
				},
			});
		return recordContent?.version ?? null;
	}

	async findRecordCollaboratorId(
		recordId: string,
		employeePositionId: string,
	): Promise<string | null> {
		const result = await this.dataSource
			.getRepository(RecordCollaborator)
			.findOne({
				where: {
					recordId,
					employeePositionId,
				},
			});
		return result?.id ?? null;
	}

	async getRecordStatus(recordId: string): Promise<string | null> {
		const result = await this.dataSource.getRepository(Record).findOne({
			where: {
				id: recordId,
			},
			select: {
				id: true,
				statusKey: true,
			},
		});

		return result?.statusKey ?? null;
	}

	async getCurrentRecordContentId(recordId: string): Promise<string | null> {
		const recordContent = await this.dataSource
			.getRepository(RecordContent)
			.findOne({
				where: {
					recordId,
					isCurrent: true,
				},
				select: {
					id: true,
				},
			});

		return recordContent?.id ?? null;
	}
}
