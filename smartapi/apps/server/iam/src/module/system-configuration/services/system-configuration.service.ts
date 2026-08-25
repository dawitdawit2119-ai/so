import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { SystemConfigurationRepository } from "../repositories/system-configuration.repository";
import { SystemConfiguration } from "@/so/entities/iam/system-configuration/system-configuration.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class SystemConfigurationService extends TEntityCrudService<SystemConfiguration> {
	constructor(
		private readonly systemConfigurationRepository: SystemConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(systemConfigurationRepository, rmsRMQClient);
	}
}
