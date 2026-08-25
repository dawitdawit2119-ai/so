import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResourceType } from "@/so/entities/booking/resource-types.entity";
import { ResourceTypeRepository } from "../repositories/resource-type.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResourceTypeService extends TExtraCrudService<ResourceType> {
	constructor(
		private readonly resourceTypeRepository: ResourceTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(resourceTypeRepository, rmsRMQClient);
	}
}
