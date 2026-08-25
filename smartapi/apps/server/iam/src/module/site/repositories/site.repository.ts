import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Site } from "@/so/entities/iam/site/site.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SiteRepository extends TEntityCrudRepository<Site> {
	constructor(
		@InjectRepository(Site)
		private readonly siteRepo: Repository<Site>,
	) {
		super(siteRepo);
	}
}
