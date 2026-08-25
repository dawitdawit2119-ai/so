import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ResourcePrice } from "@/so/entities/booking/resource-price.entity";

@Injectable()
export class ResourcePriceRepository extends TExtraCrudRepository<ResourcePrice> {
	constructor(
		@InjectRepository(ResourcePrice)
		private readonly resourcePriceRepo: Repository<ResourcePrice>,
	) {
		super(resourcePriceRepo, "resourceId");
	}

	async create(itemData: any): Promise<ResourcePrice | ResourcePrice[]> {
		return await this.resourcePriceRepo.manager.transaction(
			async (entityManager) => {
				const repo = entityManager.getRepository(ResourcePrice);

				// Get the latest version for the resource
				const latest = await repo.findOne({
					where: { resourceId: itemData.resourceId, isLatest: true },
					order: { version: "DESC" },
					select: {
						id: true,
						version: true,
					},
				});
				const nextVersion = latest ? latest.version + 1 : 1;

				// Mark previous as not latest
				await repo.update(
					{ resourceId: itemData.resourceId },
					{ isLatest: false },
				);

				// Create new entity with incremented version
				const newEntity = repo.create({
					...itemData,
					version: nextVersion,
					isLatest: true,
				});
				await repo.insert(newEntity);
				return newEntity;
			},
		);
	}

	async update(id: string, itemData: any): Promise<any> {
		const result = await this.resourcePriceRepo.update(
			{ id, isLatest: true },
			{ isLatest: itemData.isLatest },
		);
		if (result.affected === 0) {
			throw new BadRequestException("resource_price_not_found");
		}
		return result;
	}
}
