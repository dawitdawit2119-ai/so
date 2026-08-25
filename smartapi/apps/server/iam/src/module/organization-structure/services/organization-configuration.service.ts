import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Injectable, Logger } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { UserRepository } from "src/module/user/repositories/user.repository";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { UnitConfigurationRepository } from "../repositories/unit-configuration.repository";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { OrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-configuration.entity";
import { OrganizationConfigurationRepository } from "../repositories/organization-configuration.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class OrganizationConfigurationService extends TExtraCrudService<OrganizationConfiguration> {
	private readonly logger = new Logger(OrganizationConfigurationService.name);

	constructor(
		private readonly orgConfRepository: OrganizationConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(orgConfRepository, rmsRMQClient);
	}

	async findOrgsWithComplaintEnabled(
		query: QueryParamsDto<OrganizationConfiguration>,
	) {
		return this.orgConfRepository.findOrgsWithComplaintEnabled(query);
	}
}
