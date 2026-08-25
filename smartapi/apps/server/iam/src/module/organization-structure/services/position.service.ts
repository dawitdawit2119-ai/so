import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Injectable } from "@nestjs/common";
import { PositionRepository } from "../repositories/position.repository";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { DataSource } from "typeorm";
import { PositionScopeToFetch } from "@/so/utils/enums/iam/position-scope-to-fetch.enum";
import { PositionConfigurationRepository } from "../repositories/position-configuration.repository";
import { UnitConfigurationRepository } from "../repositories/unit-configuration.repository";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class PositionService extends TExtraCrudService<Position> {
	constructor(
		private readonly departmentRepository: PositionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClienta: ClientProxy,
		private readonly positionConfigurationRepository: PositionConfigurationRepository,
		private readonly unitConfigurationRepository: UnitConfigurationRepository,
		private readonly dataSource: DataSource,
	) {
		super(departmentRepository, rmsRMQClienta);
	}

	async getCurrentEmployeesByPositionId(id: string) {
		return await this.departmentRepository.getCurrentEmployeesByPositionId(id);
	}

	async getHierarchy(unitId: string) {
		const positions = await this.departmentRepository.findAll(unitId);

		const hierarchy = this.buildHierarchy(positions.items);

		return hierarchy;
	}

	async getPositionsParallelAndBelow(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findPositionsParallelAndBelow(
			user,
			query,
		);
	}

	async getAllPositions(user: TCurrentUser, query: QueryParamsDto<Position>) {
		return await this.departmentRepository.findAllPosition(user, query);
	}

	async getScopedPosition(user: TCurrentUser, query: QueryParamsDto<Position>) {
		const positionConfiguration =
			await this.positionConfigurationRepository.findPositionConfigurationByPositionId(
				user.employee.position.id,
			);

		let positionScopeToFetch: PositionScopeToFetch = PositionScopeToFetch.ALL;
		if (!positionConfiguration?.positionScopeToFetch) {
			const unitConfiguration =
				await this.unitConfigurationRepository.findUnitConfigurationByUnitId(
					user.employee.unitId,
				);
			if (unitConfiguration?.positionScopeToFetch) {
				positionScopeToFetch = unitConfiguration.positionScopeToFetch;
			}
		} else {
			positionScopeToFetch = positionConfiguration.positionScopeToFetch;
		}
		switch (positionScopeToFetch) {
			case PositionScopeToFetch.ALL:
				return await this.getAllPositions(user, query);
			case PositionScopeToFetch.PARALLEL_WITH_ALL_CHILD:
				return await this.getPositionsParallelAndBelow(user, query);
			case PositionScopeToFetch.IMMEDIATE_CHILD:
				return await this.getImmediateChildPositions(user, query);
			case PositionScopeToFetch.PARALLEL_WITH_IMMEDIATE_CHILD:
				return await this.getParallelAndImmediateChildPositions(user, query);
		}
	}

	async getImmediateChildPositions(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findImmediateChildPosition(
			user,
			query,
		);
	}

	async getParallelAndImmediateChildPositions(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findParallelAndImmediateChildPosition(
			user,
			query,
		);
	}

	async changeParentPosition(positionId: string, newParentId: string | null) {
		return await this.departmentRepository.changeParentPosition(
			positionId,
			newParentId,
		);
	}

	async getOtherPositionsInTheSameUnit(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findOtherPositionsInTheSameUnit(
			user.employee.unitId,
			user.employee.position.id,
			query,
			"receive",
		);
	}

	async getExternalRecordReceivingPositions(
		unitId: string,
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findOtherPositionsInTheSameUnit(
			unitId,
			user.employee.position.id,
			query,
			"receive",
		);
	}

	async getOtherPositionsForRecordAssignment(
		user: TCurrentUser,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findOtherPositionsInTheSameUnit(
			user.employee.unitId,
			user.employee.position.id,
			query,
			"assign",
		);
	}

	async findAllChildren(parentId: string, query: QueryParamsDto<Position>) {
		return await this.departmentRepository.findChildPositions(parentId, query);
	}

	async findAllByPositionTypeKey(
		user: TCurrentUser,
		key: string,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findAllByPositionTypeKey(
			user.employee.unitId,
			key,
			query,
		);
	}

	async findAllByRank(
		unitId: string,
		rank: number,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findAllByRank(unitId, rank, query);
	}

	async getSecondLevelPositions(
		unitId: string,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findSecondLevelPositions(
			unitId,
			query,
		);
	}

	async findAllByPositionTypeKeyAndUnitId(
		unitId: string,
		key: string,
		query: QueryParamsDto<Position>,
	) {
		return await this.departmentRepository.findAllByPositionTypeKey(
			unitId,
			key,
			query,
		);
	}

	private buildHierarchy(positions: Position[]): Position[] {
		const positionMap = new Map<string, Position>();

		// Initialize map and add subPositions array
		for (const position of positions) {
			position.subPositions = [];
			positionMap.set(position.id, position);
		}

		const hierarchy: Position[] = [];

		for (const position of positions) {
			if (position.parentPositionId) {
				const parent = positionMap.get(position.parentPositionId);
				if (parent?.subPositions) {
					parent.subPositions.push(position);
				}
			} else {
				// Top-level node (no parent)
				hierarchy.push(position);
			}
		}

		return hierarchy;
	}
}
