import { DefaultUnit } from "@/so/entities/iam/organization-structure/default-unit.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

@Injectable()
export class DefaultUnitRepository extends TExtraCrudRepository<DefaultUnit> {
	constructor(
		@InjectRepository(DefaultUnit)
		private readonly defaultUnitRepo: Repository<DefaultUnit>,
	) {
		super(defaultUnitRepo, "organizationTypeId");
	}
}
