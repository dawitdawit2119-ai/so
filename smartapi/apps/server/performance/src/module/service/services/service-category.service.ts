import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ServiceCategoryRepository } from "../repositories/service-category.repository";
import { ServiceCategory } from "@/so/entities/performance/service/service-category.entity";

@Injectable()
export class ServiceCategoryService extends TExtraCrudService<ServiceCategory> {
	constructor(
		private readonly serviceCategoryRepository: ServiceCategoryRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(serviceCategoryRepository, rmsRMQClient);
	}
}
