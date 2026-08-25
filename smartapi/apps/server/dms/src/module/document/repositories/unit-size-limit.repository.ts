import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";
import { UnitSizeLimit } from "@/so/entities/dms/storage-limit/unit-size-limit.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";

@Injectable()
export class UnitSizeLimitRepository extends TExtraCrudRepository<UnitSizeLimit> {
	constructor(
		@InjectRepository(UnitSizeLimit)
		private readonly unitSizeLimitRepo: Repository<UnitSizeLimit>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(unitSizeLimitRepo, "unitId");
	}

	async getOrganizationSizeLimitIdByUnitId(unitId: string): Promise<{
		id: string;
		storageUsedBytes: number;
		storageLimitBytes: number;
	} | null> {
		const unit = await this.dataSource.getRepository(Unit).findOne({
			where: { id: unitId },
			select: {
				id: true,
				organization: {
					id: true,
					organizationSizeLimit: {
						id: true,
						storageLimitBytes: true,
					},
				},
			},
			relations: { organization: { organizationSizeLimit: true } },
		});

		const orgLimit = unit?.organization?.organizationSizeLimit;
		if (!orgLimit) return null;

		// Compute how much capacity has already been allocated across all units
		// in this organization rather than reading the stale storageUsedBytes column.
		const { allocated } = await this.unitSizeLimitRepo
			.createQueryBuilder("usl")
			.select("COALESCE(SUM(usl.storageLimitBytes), 0)", "allocated")
			.where("usl.organizationSizeLimitId = :orgLimitId", {
				orgLimitId: orgLimit.id,
			})
			.getRawOne();

		return {
			id: orgLimit.id,
			storageLimitBytes: orgLimit.storageLimitBytes,
			storageUsedBytes: Number(allocated),
		};
	}
}
