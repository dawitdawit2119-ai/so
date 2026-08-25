import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import {
	Body,
	Controller,
	Get,
	Post,
	Query,
	Res,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOperation,
	ApiQuery,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import {
	AdminDashboardReportDto,
	AdminDashboardReportQueryDto,
	MyActivityReportDto,
} from "../dtos/report.dto";
import { ReportService } from "../services/report.service";

@Controller({ path: "reports", version: "1" })
@ApiTags("Reports")
@ApiBearerAuth()
export class ReportController {
	constructor(private readonly reportService: ReportService) {}

	@Post("admin-dashboard")
	@ApiOperation({
		summary:
			"Generate an admin dashboard report (requires CAN_VIEW_DMS_REPORTS permission)",
	})
	@ApiBody({ type: AdminDashboardReportQueryDto })
	@UseGuards(PermissionGuard([EDmsPermissionKey.CAN_VIEW_DMS_REPORTS]))
	async adminDashboardReport(
		@Body() query: AdminDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.reportService.adminDashboardReport(query, user);
	}

	@Get("admin-dashboard/export")
	@ApiOperation({ summary: "Export the admin dashboard report as a CSV file" })
	@ApiResponse({
		status: 200,
		description: "CSV file download",
		content: { "text/csv": {} },
	})
	@UseGuards(PermissionGuard([EDmsPermissionKey.CAN_VIEW_DMS_REPORTS]))
	@ApiQuery({ name: "unitId", required: false })
	@ApiQuery({ name: "organizationId", required: false })
	@ApiQuery({ name: "startDate", required: false })
	@ApiQuery({ name: "endDate", required: false })
	async exportAdminDashboard(
		@Query() query: AdminDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
		@Res() res,
	) {
		const csv = await this.reportService.exportAdminDashboardCsv(query, user);
		const filename = `dms-report-${new Date().toISOString().slice(0, 10)}.csv`;
		res.set({
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="${filename}"`,
			"Content-Length": Buffer.byteLength(csv, "utf8"),
		});
		res.send(csv);
	}

	@Get("my-activity")
	@ApiOperation({
		summary: "Get a summary of the current user's document activity",
	})
	@ApiResponse({ status: 200, type: MyActivityReportDto })
	async myActivityReport(@CurrentUser() user: TCurrentUser) {
		return await this.reportService.myActivityReport(user);
	}
}
