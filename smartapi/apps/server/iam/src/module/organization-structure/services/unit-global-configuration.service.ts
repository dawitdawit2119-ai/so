import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Injectable, Logger } from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { GlobalUnitConfiguration } from "@/so/entities/iam/organization-structure/unit-global-configuration.entity";
import { GlobalUnitConfigurationRepository } from "../repositories/unit-global-configuration.repository";

@Injectable()
export class GlobalUnitConfigurationService extends TExtraCrudService<GlobalUnitConfiguration> {
	private readonly logger = new Logger(GlobalUnitConfigurationService.name);

	constructor(
		private readonly unitConfRepository: GlobalUnitConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(unitConfRepository, rmsRMQClient);
	}
}
