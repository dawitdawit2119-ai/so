import { Controller, Get, Query } from "@nestjs/common";
import { EscalationService } from "../services/escalation.service";
import { Cron, CronExpression } from "@nestjs/schedule";
import { ReportService } from "../services/report.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import {
	DashboardOkResponseDto,
	GetDashboardForRODto,
	RoDashboardQueryParamsDto,
	TabCountsDto,
} from "../dtos/report.dto";

@Controller("report")
@ApiTags("Report")
@ApiBearerAuth()
export class ReportController {
	constructor(private readonly reportService: ReportService) {}

	@Get("dashboard")
	@ApiOkResponse({
		type: DashboardOkResponseDto,
	})
	async handleReportGeneration(@CurrentUser() user: TCurrentUser) {
		return await this.reportService.getDashboardReport(user);
	}

	@Get("tab-counts")
	@ApiOkResponse({
		type: TabCountsDto,
	})
	async handleTabCounts(@CurrentUser() user: TCurrentUser) {
		return await this.reportService.getTabCounts(user);
	}

	@Get("ro-dashboard")
	@ApiOkResponse({
		type: GetDashboardForRODto,
	})
	async handleRODashboardGeneration(
		@CurrentUser() user: TCurrentUser,
		@Query() roDashboardQuery: RoDashboardQueryParamsDto,
	) {
		return await this.reportService.getRODashboardReport(
			user,
			roDashboardQuery,
		);
	}
}
