import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { PositionService } from "@/so/entities/performance/plan/position-service.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Service } from "@/so/entities/performance/service/service.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class PositionServiceRepository extends TRelationCrudRepository<
	PositionService,
	Position,
	Service
> {
	constructor(
		@InjectRepository(PositionService)
		private readonly positionServiceRepo: Repository<PositionService>,
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
		@InjectRepository(Service)
		private readonly serviceRepo: Repository<Service>,
	) {
		super(
			positionServiceRepo,
			positionRepo,
			serviceRepo,
			"positionServices",
			"positionId",
			"serviceId",
		);
	}

	async getServiceByPositionId(
		firstId: string,
		query: QueryParamsDto<Service>,
	) {
		const { skip = undefined, take = undefined, order = {} } = query || {};

		try {
			const [result, count] = await this.positionServiceRepo.findAndCount({
				where: {
					positionId: firstId,
				},
				skip,
				take,
				order,
				relations: {
					service: true,
				},
			});

			return {
				count,
				items: result,
			};
		} catch (error) {
			console.error("Error in getServiceByPositionId:", error);
			throw error;
		}
	}

	async assignFirstsForSecond(
		secondId: string,
		firstIds: string[],
		payload?: any,
	) {
		try {
			const itemData = this.positionServiceRepo.create(
				firstIds.map((firstId) => ({
					...payload,
					positionId: firstId,
					serviceId: secondId,
				})) as any,
			);
			await this.positionServiceRepo.manager.transaction(
				async (entityManager) => {
					await entityManager.insert(this.positionServiceRepo.target, itemData);
				},
			);

			return {
				count: itemData.length,
				items: itemData,
			};
		} catch (error) {
			console.error("Error in assignSecond:", error);
			throw error;
		}
	}
}
