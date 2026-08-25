import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ResourceTypeRepository } from "../repositories/resource_type.repository";
import { ResourceType } from "@/so/entities/record/template/resource_type.entity";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";

@Injectable()
export class ResourceTypeService extends TEntityCrudService<ResourceType> {
	constructor(
		private readonly resourceTypeRepository: ResourceTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(resourceTypeRepository, rmsRMQClient);
	}
}
