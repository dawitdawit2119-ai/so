import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { OrganizationSetting } from "@/so/entities/iam/organization-structure/organization-setting.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Injectable } from "@nestjs/common";

@Injectable()
export class OrganizationSettingRepository extends TExtraCrudRepository<OrganizationSetting> {
	constructor(
		@InjectRepository(OrganizationSetting)
		private readonly repo: Repository<OrganizationSetting>,
	) {
		super(repo, "organizationId");
	}
}
