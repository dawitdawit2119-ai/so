import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { OkrReportDetailRepository } from "../repositories/okr-report-detail.repository";
import { OkrReportDetail } from "@/so/entities/performance/okr/okr-report-detail.entity";

@Injectable()
export class OkrReportDetailService extends TExtraCrudService<OkrReportDetail> {
	constructor(
		private readonly okrReportDetailRepository: OkrReportDetailRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(okrReportDetailRepository, rmsRMQClient);
	}
}
