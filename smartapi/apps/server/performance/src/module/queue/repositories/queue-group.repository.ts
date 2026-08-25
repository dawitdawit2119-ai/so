import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { QueueGroup } from "@/so/entities/performance/queue/queue-group.entity";

@Injectable()
export class QueueGroupRepository extends TExtraCrudRepository<QueueGroup> {
	constructor(
		@InjectRepository(QueueGroup)
		private readonly queueGroupRepo: Repository<QueueGroup>,
	) {
		super(queueGroupRepo, "unitId");
	}

	async create(itemData: any, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository(QueueGroup)
			: this.queueGroupRepo;
		const items = repo.create(itemData);
		await repo.save(items);
		return items;
	}
}
