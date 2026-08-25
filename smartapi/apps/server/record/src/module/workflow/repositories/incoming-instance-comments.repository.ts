import { IncomingInstanceComments } from "@/so/entities/record/workflow/incoming-instance-comments.entity";
import { getAllColumnsForSelect } from "@/so/modules/typeorm/select-all-column";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { Record } from "@/so/entities/record/record/record.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { DataSource, EntityManager, Repository } from "typeorm";
import { safeSave } from "@/so/modules/mezgeb/mezgeb/client/client-save-update";

@Injectable()
export class IncomingInstanceCommentsRepository extends TExtraCrudRepository<IncomingInstanceComments> {
	constructor(
		@InjectRepository(IncomingInstanceComments)
		private readonly incomingInstanceCommentsRepository: Repository<IncomingInstanceComments>,
		@InjectDataSource() private datasource: DataSource,
	) {
		super(incomingInstanceCommentsRepository, "incomingInstanceId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<IncomingInstanceComments>,
		manager?: EntityManager,
	): Promise<{ count: number; items: IncomingInstanceComments[] }> {
		const repo = manager
			? manager.getRepository<IncomingInstanceComments>(
					IncomingInstanceComments,
				)
			: this.incomingInstanceCommentsRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				incomingInstanceId: parentId,
			},
			relations: {
				commentor: {
					employee: true,
				},
				delegateCommenter: {
					employee: true,
				},
			},
			select: {
				...getAllColumnsForSelect(IncomingInstanceComments, this.datasource),
				delegateCommenter: {
					id: true,
					employee: {
						id: true,
						name: true,
					},
				},
				commentor: {
					id: true,
					employee: {
						id: true,
						name: true,
					},
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async updateLatestRemarkAt(
		incomingInstanceId: string,
		remarkAt: Date,
		manager: EntityManager,
	) {
		await safeSave(
			manager.getRepository(IncomingInstance),
			{ id: incomingInstanceId },
			{ latestRemarkAt: remarkAt },
		);
	}

	async auditRecordUpdatedAt(
		incomingInstanceId: string,
		manager: EntityManager,
	) {
		const parentInstance = await manager
			.getRepository(IncomingInstance)
			.findOne({
				where: {
					id: incomingInstanceId,
				},
				select: {
					recordId: true,
				},
			});
		await safeSave(
			manager.getRepository(Record),
			{ id: parentInstance.recordId },
			{ updatedAt: new Date() },
		);
	}

	async findCommentsByRecord(
		recordId: string,
		queryParams: QueryParamsDto<IncomingInstanceComments>,
	) {
		const commentorId = (queryParams as any).commentorId;
		const assigneeId = (queryParams as any).assigneeId;
		const skip = queryParams.skip ?? 0;
		const take = queryParams.take ?? 10;

		let query = this.incomingInstanceCommentsRepository
			.createQueryBuilder("iic")
			.innerJoin(IncomingInstance, "ii", "ii.id = iic.incomingInstanceId")
			.where("ii.recordId = :recordId", { recordId })
			.leftJoinAndSelect("iic.commentor", "commentor")
			.leftJoinAndSelect("commentor.employee", "commentorEmployee")
			.leftJoinAndSelect("iic.delegateCommenter", "delegateCommenter")
			.leftJoinAndSelect(
				"delegateCommenter.employee",
				"delegateCommenterEmployee",
			)
			.leftJoinAndSelect("ii.assignee", "assignee")
			.leftJoinAndSelect("assignee.employee", "assigneeEmployee")
			.select([
				"iic.id",
				"iic.incomingInstanceId",
				"iic.comment",
				"iic.createdAt",
				"iic.updatedAt",
				"commentor.id",
				"commentor.employeePositionId",
				"commentorEmployee.id",
				"commentorEmployee.name",
				"delegateCommenter.id",
				"delegateCommenter.employeePositionId",
				"delegateCommenterEmployee.id",
				"delegateCommenterEmployee.name",
				"assignee.id",
				"assignee.employeePositionId",
				"assigneeEmployee.id",
				"assigneeEmployee.name",
			])
			.orderBy("iic.createdAt", "DESC")
			.skip(skip)
			.take(take);

		if (commentorId) {
			query = query.andWhere(
				"(iic.commentorId = :commentorId OR iic.delegateCommenterId = :commentorId)",
				{ commentorId },
			);
		}

		if (assigneeId) {
			query = query.andWhere(
				"(ii.assigneeId = :assigneeId OR ii.delegateAssigneeId = :assigneeId)",
				{ assigneeId },
			);
		}

		const [items, count] = await query.getManyAndCount();

		return { items, count };
	}
}
