import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResourceType } from "@/so/entities/record/template/resource_type.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ResourceTypeRepository extends TEntityCrudRepository<ResourceType> {
	constructor(
		@InjectRepository(ResourceType)
		private readonly resourceTypeRepository: Repository<ResourceType>,
	) {
		super(resourceTypeRepository);
	}
}
