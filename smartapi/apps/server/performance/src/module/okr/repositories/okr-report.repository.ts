import { OkrReport } from "@/so/entities/performance/okr/okr-report.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { OkrReportParamsDto } from "../dtos/request/okr-report.dto";

@Injectable()
export class OkrReportRepository extends TExtraCrudRepository<OkrReport> {
	constructor(
		@InjectRepository(OkrReport)
		private readonly okrReportRepository: Repository<OkrReport>,
	) {
		super(okrReportRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: OkrReportParamsDto,
		manager?: EntityManager,
	) {
		const repo = manager
			? manager.getRepository(OkrReport)
			: this.okrReportRepository;
		const { employeePositionId = undefined, parentPositionId = undefined } =
			query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				planYearId: parentId,
				employeePositionId,
				employeePosition: {
					position: {
						parentPositionId: parentPositionId,
					},
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
