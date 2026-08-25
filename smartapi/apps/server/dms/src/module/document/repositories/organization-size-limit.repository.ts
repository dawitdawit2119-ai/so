import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";

@Injectable()
export class OrganizationSizeLimitRepository extends TExtraCrudRepository<OrganizationSizeLimit> {
	constructor(
		@InjectRepository(OrganizationSizeLimit)
		private readonly organizationSizeLimitRepo: Repository<OrganizationSizeLimit>,
	) {
		super(organizationSizeLimitRepo, "organizationId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<OrganizationSizeLimit>,
		manager?: EntityManager,
	): Promise<{ count: number; items: OrganizationSizeLimit[] }> {
		const repo = manager
			? manager.getRepository<OrganizationSizeLimit>(
					this.organizationSizeLimitRepo.metadata.target,
				)
			: this.organizationSizeLimitRepo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				organizationId: parentId,
			},
			relations: {
				organization: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
