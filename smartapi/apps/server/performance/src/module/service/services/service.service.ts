import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Service } from "@/so/entities/performance/service/service.entity";
import { ServiceRepository } from "../repositories/service.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class ServiceService extends TExtraCrudService<Service> {
	constructor(
		private readonly serviceRepository: ServiceRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(serviceRepository, rmsRMQClient);
	}

	async create(itemData: Service, user: TCurrentUser) {
		if (!user?.employee?.organizationId) {
			throw new BadRequestException("Organization not found for current user");
		}
		itemData.organizationId = user.employee.organizationId;
		const resp = await this.serviceRepository.create(itemData);
		return resp;
	}
}
