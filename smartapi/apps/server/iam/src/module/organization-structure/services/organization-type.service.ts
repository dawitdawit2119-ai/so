import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { OrganizationTypeRepository } from "../repositories/organization-type.repository";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
@Injectable()
export class OrganizationTypeService extends TEntityCrudService<OrganizationType> {
	constructor(
		private readonly roleRepository: OrganizationTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(roleRepository, rmsRMQClient);
	}
}
