import { OkrReportDetail } from "@/so/entities/performance/okr/okr-report-detail.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";

@Injectable()
export class OkrReportDetailRepository extends TExtraCrudRepository<OkrReportDetail> {
	constructor(
		@InjectRepository(OkrReportDetail)
		private readonly okrReportDetailRepository: Repository<OkrReportDetail>,
	) {
		super(okrReportDetailRepository, "reportId");
	}
}
