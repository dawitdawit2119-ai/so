import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository } from "typeorm";
import { Injectable } from "@nestjs/common";
import { GlobalOrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-global-configuration.entity";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class GlobalOrganizationConfigurationRepository extends TExtraCrudRepository<GlobalOrganizationConfiguration> {
	constructor(
		@InjectRepository(GlobalOrganizationConfiguration)
		private readonly orgRepo: Repository<GlobalOrganizationConfiguration>,
		private readonly dataSource: DataSource,
	) {
		super(orgRepo, "organizationId");
	}

	async update(id: string, itemData: any, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository<GlobalOrganizationConfiguration>(
					this.orgRepo.metadata.target,
				)
			: this.orgRepo;
		return await safeSave(
			repo,
			{
				id,
			},
			itemData,
		);
	}
}
