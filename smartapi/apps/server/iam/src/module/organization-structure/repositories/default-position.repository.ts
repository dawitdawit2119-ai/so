import { DefaultPosition } from "@/so/entities/iam/organization-structure/default-position.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, type Repository } from "typeorm";
import {
	DefaultPositionBulkUpdateDto,
	DefaultPositionTreeDto,
} from "../dtos/default-position.dto";

@Injectable()
export class DefaultPositionRepository extends TExtraCrudRepository<DefaultPosition> {
	constructor(
		@InjectRepository(DefaultPosition)
		private readonly defaultPositionRepo: Repository<DefaultPosition>,
		private readonly dataSource: DataSource,
	) {
		super(defaultPositionRepo, "defaultUnitId");
	}

	async bulkUpdate(payload: DefaultPositionBulkUpdateDto) {
		return await this.dataSource.transaction(async (manager) => {
			await manager.getRepository(DefaultPosition).delete({
				defaultUnitId: payload.defaultUnitId,
			});

			const positions = this.buildPositionTree(
				payload.positions,
				payload.defaultUnitId,
			);

			return await manager.getRepository(DefaultPosition).save(positions);
		});
	}

	async getHierarchy(defaultUnitId: string): Promise<DefaultPosition[]> {
		const positions = await this.defaultPositionRepo.find({
			where: { defaultUnitId },
			order: { rank: "ASC", createdAt: "ASC" },
		});

		const positionMap = new Map<string, DefaultPosition>();
		const roots: DefaultPosition[] = [];

		for (const position of positions) {
			if (!position.id) {
				continue;
			}
			position.childDefaultPositions = [];
			positionMap.set(position.id, position);
		}

		for (const position of positions) {
			if (!position.id) {
				continue;
			}

			if (position.parentId && positionMap.has(position.parentId)) {
				positionMap
					.get(position.parentId)
					.childDefaultPositions?.push(position);
				continue;
			}

			roots.push(position);
		}

		return roots;
	}

	private buildPositionTree(
		positions: DefaultPositionTreeDto[] = [],
		defaultUnitId: string,
		parentId?: string,
	): DefaultPosition[] {
		return positions.map((position) => ({
			name: position.name,
			key: position.key,
			description: position.description,
			rank: position.rank,
			defaultUnitId,
			parentId,
			childDefaultPositions: this.buildPositionTree(
				position.childDefaultPositions ?? [],
				defaultUnitId,
			),
		}));
	}
}
