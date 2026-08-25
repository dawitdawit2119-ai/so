import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Resource } from "@/so/entities/booking/resource.entity";
import { ResourceRepository } from "../repositories/resource.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResourceService extends TExtraCrudService<Resource> {
	constructor(
		private readonly resourceRepository: ResourceRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(resourceRepository, rmsRMQClient);
	}

	async activateResource(id: string, tenantId: string): Promise<Resource> {
		return await this.resourceRepository.activateResource(id, tenantId);
	}

	async deactivateResource(id: string, tenantId: string): Promise<Resource> {
		return await this.resourceRepository.deactivateResource(id, tenantId);
	}

	async getTenantAvailableResources(
		tenantId: string,
		query: QueryParamsDto<Resource>,
	): Promise<any> {
		return await this.resourceRepository.getTenantAvailableResources(
			tenantId,
			query,
		);
	}
}
