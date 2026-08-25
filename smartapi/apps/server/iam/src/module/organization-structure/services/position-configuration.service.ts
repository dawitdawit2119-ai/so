import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Injectable, Logger } from "@nestjs/common";
import { PositionConfiguration } from "@/so/entities/iam/organization-structure/position-configuration.entity";
import { PositionConfigurationRepository } from "../repositories/position-configuration.repository";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class PositionConfigurationService extends TExtraCrudService<PositionConfiguration> {
	private readonly logger = new Logger(PositionConfigurationService.name);

	constructor(
		private readonly positionConfRepository: PositionConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(positionConfRepository, rmsRMQClient);
	}
}
