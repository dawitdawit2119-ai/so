import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { ServiceCategory } from "@/so/entities/performance/service/service-category.entity";

@Injectable()
export class ServiceCategoryRepository extends TExtraCrudRepository<ServiceCategory> {
	constructor(
		@InjectRepository(ServiceCategory)
		private readonly serviceCategoryRepository: Repository<ServiceCategory>,
	) {
		super(serviceCategoryRepository, "organizationId");
	}
}
