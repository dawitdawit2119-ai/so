import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { Tenant } from "@/so/entities/booking/tenant.entity";
import { TenantRepository } from "../repositories/tenant.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TenantService extends TEntityCrudService<Tenant> {
	constructor(
		private readonly tenantRepository: TenantRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(tenantRepository, rmsRMQClient);
	}
}
