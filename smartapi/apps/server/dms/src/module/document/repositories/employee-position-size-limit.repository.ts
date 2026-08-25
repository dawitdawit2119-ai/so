import { EmployeePositionSizeLimit } from "@/so/entities/dms/storage-limit/employee-position-size-limit.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";

@Injectable()
export class EmployeePositionSizeLimitRepository extends TExtraCrudRepository<EmployeePositionSizeLimit> {
	constructor(
		@InjectRepository(EmployeePositionSizeLimit)
		private readonly employeePositionSizeLimitRepo: Repository<EmployeePositionSizeLimit>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(employeePositionSizeLimitRepo, "employeePositionId");
	}

	async getPositionSizeLimitIdByEmployeePositionId(
		employeePositionId: string,
	): Promise<{
		id: string;
		storageUsedBytes: number;
		storageLimitBytes: number;
	} | null> {
		const employeePosition = await this.dataSource
			.getRepository(EmployeePosition)
			.findOne({
				where: { id: employeePositionId },
				select: {
					positionId: true,
					position: {
						positionSizeLimit: {
							id: true,
							storageLimitBytes: true,
						},
					},
				},
				relations: { position: { positionSizeLimit: true } },
			});

		const posLimit = employeePosition?.position?.positionSizeLimit;
		if (!posLimit) return null;

		// Sum what has already been allocated to employee positions in this position.
		const { allocated } = await this.employeePositionSizeLimitRepo
			.createQueryBuilder("epsl")
			.select("COALESCE(SUM(epsl.storageLimitBytes), 0)", "allocated")
			.where("epsl.positionSizeLimitId = :posLimitId", {
				posLimitId: posLimit.id,
			})
			.getRawOne();

		return {
			id: posLimit.id,
			storageLimitBytes: posLimit.storageLimitBytes,
			storageUsedBytes: Number(allocated),
		};
	}
}
