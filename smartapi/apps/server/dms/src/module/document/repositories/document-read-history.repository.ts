import { DocumentReadHistory } from "@/so/entities/dms/document/document-read-history.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

export type DocumentReadHistoryRow = {
	id: string;
	userId: string;
	employeePositionId?: string;
	documentVersionId?: string;
	createdAt: Date;
	amharicCreatedAt?: string;
};

@Injectable()
export class DocumentReadHistoryRepository extends TEntityCrudRepository<DocumentReadHistory> {
	constructor(
		@InjectRepository(DocumentReadHistory)
		private readonly readHistoryRepo: Repository<DocumentReadHistory>,
	) {
		super(readHistoryRepo);
	}

	async record(
		documentId: string,
		userId: string,
		employeePositionId?: string,
		documentVersionId?: string,
	): Promise<void> {
		await this.readHistoryRepo.save(
			this.readHistoryRepo.create({
				documentId,
				documentVersionId,
				user: { id: userId },
				employeePositionId,
			}),
		);
	}

	async findByDocument(
		documentId: string,
		skip = 0,
		take = 20,
	): Promise<{ items: DocumentReadHistoryRow[]; count: number }> {
		const [items, count] = await this.readHistoryRepo.findAndCount({
			where: { documentId },
			relations: { user: true },
			order: { createdAt: "DESC" },
			skip,
			take,
			select: {
				id: true,
				employeePositionId: true,
				documentVersionId: true,
				createdAt: true,
				amharicCreatedAt: true,
				user: { id: true },
			},
		});
		return {
			items: items.map((item) => ({
				id: item.id,
				userId: item.user.id,
				employeePositionId: item.employeePositionId,
				documentVersionId: item.documentVersionId,
				createdAt: item.createdAt,
				amharicCreatedAt: item.amharicCreatedAt,
			})),
			count,
		};
	}
}
