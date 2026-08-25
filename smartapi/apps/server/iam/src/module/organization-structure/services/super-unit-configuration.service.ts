import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { SuperUnitConfiguration } from "@/so/entities/iam/organization-structure/super-unit-configuration.entity";
import { SuperUnitConfigurationRepository } from "../repositories/super-unit-configuration.repository";

@Injectable()
export class SuperUnitConfigurationService extends TExtraCrudService<SuperUnitConfiguration> {
	constructor(
		private readonly superUnitConfRepository: SuperUnitConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(superUnitConfRepository, rmsRMQClient);
	}
}
