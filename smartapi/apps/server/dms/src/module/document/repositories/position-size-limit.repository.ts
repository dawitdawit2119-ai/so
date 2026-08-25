import { PositionSizeLimit } from "@/so/entities/dms/storage-limit/position-size-limit.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";

@Injectable()
export class PositionSizeLimitRepository extends TExtraCrudRepository<PositionSizeLimit> {
	constructor(
		@InjectRepository(PositionSizeLimit)
		private readonly positionSizeLimitRepo: Repository<PositionSizeLimit>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(positionSizeLimitRepo, "positionId");
	}

	async getUnitSizeLimitIdByPositionId(positionId: string): Promise<{
		id: string;
		storageUsedBytes: number;
		storageLimitBytes: number;
	} | null> {
		const position = await this.dataSource.getRepository(Position).findOne({
			where: { id: positionId },
			select: {
				unitId: true,
				unit: {
					unitSizeLimit: {
						id: true,
						storageLimitBytes: true,
					},
				},
			},
			relations: { unit: { unitSizeLimit: true } },
		});

		const unitLimit = position?.unit?.unitSizeLimit;
		if (!unitLimit) return null;

		// Sum what has already been allocated to positions in this unit.
		const { allocated } = await this.positionSizeLimitRepo
			.createQueryBuilder("psl")
			.select("COALESCE(SUM(psl.storageLimitBytes), 0)", "allocated")
			.where("psl.unitSizeLimitId = :unitLimitId", {
				unitLimitId: unitLimit.id,
			})
			.getRawOne();

		return {
			id: unitLimit.id,
			storageLimitBytes: unitLimit.storageLimitBytes,
			storageUsedBytes: Number(allocated),
		};
	}
}
