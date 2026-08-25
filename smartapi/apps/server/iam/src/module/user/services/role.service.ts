import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Injectable } from "@nestjs/common";
import type { Role } from "@/so/entities/iam/user/role.entity";
import { RoleRepository } from "../repositories/role.repository";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class RoleService extends TEntityCrudService<Role> {
	constructor(
		private readonly roleRepository: RoleRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(roleRepository, rmsRMQClient);
	}
}
