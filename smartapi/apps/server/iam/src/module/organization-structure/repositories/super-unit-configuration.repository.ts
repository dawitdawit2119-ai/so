import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SuperUnitConfiguration } from "@/so/entities/iam/organization-structure/super-unit-configuration.entity";

@Injectable()
export class SuperUnitConfigurationRepository extends TExtraCrudRepository<SuperUnitConfiguration> {
	constructor(
		@InjectRepository(SuperUnitConfiguration)
		private readonly superUnitConfRepo: Repository<SuperUnitConfiguration>,
	) {
		super(superUnitConfRepo, "unitId");
	}
}
