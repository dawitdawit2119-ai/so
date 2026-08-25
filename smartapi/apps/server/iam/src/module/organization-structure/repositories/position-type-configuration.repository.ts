import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class PositionTypeConfigurationRepository extends TExtraCrudRepository<PositionTypeConfiguration> {
	constructor(
		@InjectRepository(PositionTypeConfiguration)
		private readonly positionTypeConfigurationRepo: Repository<PositionTypeConfiguration>,
	) {
		super(positionTypeConfigurationRepo, "positionTypeId");
	}
}
