import { Injectable } from "@nestjs/common";
import { ReportRepository } from "../repositories/report.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { RoDashboardQueryParamsDto } from "../dtos/report.dto";

@Injectable()
export class ReportService {
	constructor(private readonly reportRepository: ReportRepository) {}

	async getDashboardReport(user: TCurrentUser) {
		return await this.reportRepository.getDashboardReport(user);
	}

	async getTabCounts(user: TCurrentUser) {
		return await this.reportRepository.getTabCounts(user);
	}

	async getRODashboardReport(
		user: TCurrentUser,
		roDashboardQuery: RoDashboardQueryParamsDto,
	) {
		return await this.reportRepository.getRODashboardReport(
			user,
			roDashboardQuery,
		);
	}
}
