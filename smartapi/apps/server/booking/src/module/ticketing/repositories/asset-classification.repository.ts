import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { AssetClassification } from "@/so/entities/ticketing/asset-classification.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class AssetClassificationRepository extends TEntityCrudRepository<AssetClassification> {
	constructor(
		@InjectRepository(AssetClassification)
		private readonly assetClassificationRepository: Repository<AssetClassification>,
	) {
		super(assetClassificationRepository);
	}
}
