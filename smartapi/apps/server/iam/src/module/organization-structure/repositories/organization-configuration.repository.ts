import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Injectable } from "@nestjs/common";
import { OrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-configuration.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class OrganizationConfigurationRepository extends TExtraCrudRepository<OrganizationConfiguration> {
	constructor(
		@InjectRepository(OrganizationConfiguration)
		private readonly orgRepo: Repository<OrganizationConfiguration>,
		private readonly dataSource: DataSource,
	) {
		super(orgRepo, "organizationId");
	}

	async findOrgsWithComplaintEnabled(
		query: QueryParamsDto<OrganizationConfiguration>,
	) {
		const { skip, take, order } = query;
		const [items, count] = await this.orgRepo.findAndCount({
			where: { canReceiveComplaint: true },
			relations: { organization: true },
			skip,
			take,
			order,
		});
		return { items, count };
	}
}
