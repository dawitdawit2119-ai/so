import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository, In } from "typeorm";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { Injectable } from "@nestjs/common";
import { GlobalUnitConfiguration } from "@/so/entities/iam/organization-structure/unit-global-configuration.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";

@Injectable()
export class GlobalUnitConfigurationRepository extends TExtraCrudRepository<GlobalUnitConfiguration> {
	constructor(
		@InjectRepository(GlobalUnitConfiguration)
		private readonly unitRepo: Repository<GlobalUnitConfiguration>,
		private readonly dataSource: DataSource,
	) {
		super(unitRepo, "unitId");
	}

	async findOrgUnitsConf(
		organizationId: string,
		manager?: EntityManager,
	): Promise<GlobalUnitConfiguration[]> {
		const unitIds = await manager.getRepository(Unit).find({
			where: { organizationId },
			select: { organizationId: true, id: true },
		});

		if (!unitIds.length) {
			return [];
		}

		return await manager.getRepository(GlobalUnitConfiguration).find({
			where: {
				unitId: In(unitIds.map((u) => u.id)),
			},
		});
	}
}
