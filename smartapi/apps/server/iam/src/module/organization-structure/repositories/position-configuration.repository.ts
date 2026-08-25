import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { Injectable } from "@nestjs/common";
import { PositionConfiguration } from "@/so/entities/iam/organization-structure/position-configuration.entity";

@Injectable()
export class PositionConfigurationRepository extends TExtraCrudRepository<PositionConfiguration> {
	constructor(
		@InjectRepository(PositionConfiguration)
		private readonly unitRepo: Repository<PositionConfiguration>,
		private readonly dataSource: DataSource,
	) {
		super(unitRepo, "positionId");
	}

	async findPositionConfigurationByPositionId(
		positionId: string,
	): Promise<PositionConfiguration | null> {
		return await this.unitRepo.findOne({
			where: {
				positionId,
			},
		});
	}
}
