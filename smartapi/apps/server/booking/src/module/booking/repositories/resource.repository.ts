import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ResourceType } from "@/so/entities/booking/resource-types.entity";
import { Resource } from "@/so/entities/booking/resource.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class ResourceRepository extends TExtraCrudRepository<Resource> {
	constructor(
		@InjectRepository(Resource)
		private readonly resourceRepo: Repository<Resource>,
	) {
		super(resourceRepo, "tenantId");
	}
	async activateResource(id: string, tenantId: string): Promise<Resource> {
		const resource = await this.resourceRepo.findOne({
			where: { id, tenantId },
		});
		if (!resource) {
			throw new BadRequestException("resource_not_found");
		}
		await this.resourceRepo.update({ id, tenantId }, { isAvailable: true });
		return { ...resource, isAvailable: true };
	}

	async deactivateResource(id: string, tenantId: string): Promise<Resource> {
		const resource = await this.resourceRepo.findOne({
			where: { id, tenantId },
		});
		if (!resource) {
			throw new BadRequestException("resource_not_found");
		}
		await this.resourceRepo.update({ id, tenantId }, { isAvailable: false });
		return { ...resource, isAvailable: false };
	}

	async getTenantAvailableResources(
		tenantId: string,
		query: QueryParamsDto<Resource>,
	): Promise<any> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.resourceRepo.findAndCount({
			where: {
				tenantId,
				isAvailable: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
