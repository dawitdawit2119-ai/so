import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { Injectable } from "@nestjs/common";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Service } from "@/so/entities/performance/service/service.entity";
import { PositionService } from "@/so/entities/performance/plan/position-service.entity";
import { PositionServiceRepository } from "../repositories/position-service.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class PositionServiceService extends TRelationCrudService<
	PositionService,
	Position,
	Service
> {
	constructor(
		private readonly positionServiceRepository: PositionServiceRepository,
	) {
		super(positionServiceRepository);
	}

	async getServiceByPositionId(
		firstId: string,
		query: QueryParamsDto<PositionService>,
	) {
		return await this.positionServiceRepository.getServiceByPositionId(
			firstId,
			query,
		);
	}
}
