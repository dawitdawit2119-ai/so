import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { PositionTypeConfigurationRepository } from "../repositories/position-type-configuration.repository";
import { PositionTypeConfiguration } from "@/so/entities/iam/organization-structure/position-type-configuration.entity";

@Injectable()
export class PositionTypeConfigurationService extends TExtraCrudService<PositionTypeConfiguration> {
	constructor(
		private readonly positionTypeConfigurationRepository: PositionTypeConfigurationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(positionTypeConfigurationRepository, rmsRMQClient);
	}
}
