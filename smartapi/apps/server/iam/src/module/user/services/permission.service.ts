import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Injectable } from "@nestjs/common";
import type { Permission } from "@/so/entities/iam/user/permission.entity";
import { PermissionRepository } from "../repositories/permission.repository";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class PermissionService extends TEntityCrudService<Permission> {
	constructor(
		private readonly roleRepository: PermissionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(roleRepository, rmsRMQClient);
	}
}
