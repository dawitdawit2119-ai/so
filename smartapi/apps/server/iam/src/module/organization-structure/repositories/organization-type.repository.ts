import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

@Injectable()
export class OrganizationTypeRepository extends TEntityCrudRepository<OrganizationType> {
	constructor(
		@InjectRepository(OrganizationType)
		private readonly organizationTypeRepo: Repository<OrganizationType>,
	) {
		super(organizationTypeRepo);
	}
}
