import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ResourceType } from "@/so/entities/booking/resource-types.entity";

@Injectable()
export class ResourceTypeRepository extends TExtraCrudRepository<ResourceType> {
	constructor(
		@InjectRepository(ResourceType)
		private readonly resourceTypeRepo: Repository<ResourceType>,
	) {
		super(resourceTypeRepo, "tenantId");
	}
}
