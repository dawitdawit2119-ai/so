import { Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Service } from "@/so/entities/performance/service/service.entity";
import { ServiceParamsDto } from "../dtos/request/service.dto";

@Injectable()
export class ServiceRepository extends TExtraCrudRepository<Service> {
	constructor(
		@InjectRepository(Service)
		private readonly serviceRepository: Repository<Service>,
	) {
		super(serviceRepository, "organizationId");
	}

	async findAll(
		parentId: string,
		query?: ServiceParamsDto,
		manager?: EntityManager,
	) {
		const repo = manager
			? manager.getRepository<Service>(this.serviceRepository.metadata.target)
			: this.serviceRepository;
		const { serviceCategoryId = undefined, parentServiceId = undefined } =
			query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				organizationId: parentId,
				serviceCategoryId,
				parentServiceId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
