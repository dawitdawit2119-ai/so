import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { HeritageAsset } from "@/so/entities/ticketing/heritage-asset.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class HeritageAssetRepository extends FileCrudRepository<HeritageAsset> {
	constructor(
		@InjectRepository(HeritageAsset)
		private readonly heritageAssetRepository: Repository<HeritageAsset>,
	) {
		super(heritageAssetRepository, "assetClassificationId");
	}
}
