import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { OrganizationSizeLimitRepository } from "../repositories/organization-size-limit.repository";

@Injectable()
export class OrganizationSizeLimitService extends TExtraCrudService<OrganizationSizeLimit> {
	constructor(
		private readonly organizationSizeLimitRepository: OrganizationSizeLimitRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(organizationSizeLimitRepository, rmsRMQClient);
	}
}
