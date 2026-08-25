import { Injectable } from "@nestjs/common";
import { DataSource, EntityManager, Repository } from "typeorm";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";

@Injectable()
export class RecordContentRepository extends TExtraCrudRepository<RecordContent> {
	constructor(
		@InjectRepository(RecordContent)
		private readonly recordContentRepository: Repository<RecordContent>,
		@InjectDataSource() private readonly dataSource: DataSource,
	) {
		super(recordContentRepository, "recordId");
	}

	async findOneWithRecord(
		id: string,
		manager?: EntityManager,
	): Promise<RecordContent | null> {
		const repo = manager
			? manager.getRepository<RecordContent>(RecordContent)
			: this.recordContentRepository;
		return await repo.findOne({
			where: {
				id,
			},
			relations: {
				record: true,
			},
		});
	}

	async findPreviousContentByRecordId(
		recordId: string,
	): Promise<RecordContent | null> {
		return await this.recordContentRepository.findOne({
			where: {
				recordId,
				isCurrent: true,
			},
			relations: {
				ccs: {
					employeePosition: {
						employee: true,
						position: true,
					},
					position: true,
				},
			},
			order: {
				createdAt: "DESC",
			},
			select: {
				id: true,
				recordId: true,
				body: true,
				subject: true,
				header: true,
				footer: true,
				isCurrent: true,
				createdAt: true,
				updatedAt: true,
				ccs: {
					id: true,
					type: true,
					employeePosition: {
						id: true,
						employee: {
							id: true,
							name: true,
						},
						position: {
							id: true,
							name: true,
						},
					},
					position: {
						id: true,
						name: true,
					},
				},
			},
		});
	}

	async findByIdWithOutgoingHistories(
		id: string,
	): Promise<OutgoingHistory | null> {
		return await this.dataSource.getRepository(OutgoingHistory).findOne({
			where: {
				recordId: id,
				action: ERecordWorkflowAction.SEND_BACK_BY_RO,
			},
			relations: {
				employeePosition: {
					employee: true,
				},
			},
			order: {
				createdAt: "DESC",
			},
			select: {
				id: true,
				action: true,
				createdAt: true,
				comment: true,
				version: true,
				employeePosition: {
					id: true,
					employee: {
						id: true,
						name: true,
					},
				},
			},
		});
	}
}
