import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ReportService } from "../services/report.service";
import {
	PositionSectorReportFilters,
	SectorReportFilters,
	SectorReportResponse,
	UnitPositionSectorReportFilters,
	UnitSectorReportFilters,
} from "../dtos/report.dto";

@Controller({ path: "reports", version: "1" })
@ApiTags("Reports")
@ApiBearerAuth()
export class ReportController {
	constructor(private readonly reportService: ReportService) {}

	@Get("incoming-report")
	async incomingReport(@CurrentUser() user: TCurrentUser) {
		return await this.reportService.incomingReport(user);
	}

	@Get("sector-report")
	@ApiOkResponse({ type: SectorReportResponse })
	async sectorRecordReportByPosition(
		@Query() filters: PositionSectorReportFilters,
	): Promise<SectorReportResponse> {
		return await this.reportService.getSectorRecordReportByPosition(filters);
	}

	@Get("sector-report/unit/:unitId")
	@ApiOkResponse({ type: SectorReportResponse })
	async sectorRecordReportByUnitPosition(
		@Param("unitId") unitId: string,
		@Query() filters: UnitPositionSectorReportFilters,
	): Promise<SectorReportResponse> {
		return await this.reportService.getSectorRecordReportByUnitPosition(
			unitId,
			filters,
		);
	}

	@Get("sector-records")
	@ApiOkResponse({ type: SectorReportResponse })
	async sectorRecordReport(
		@CurrentUser() user: TCurrentUser,
		@Query() filters: SectorReportFilters,
	): Promise<SectorReportResponse> {
		return await this.reportService.getSectorRecordReport(user, filters);
	}

	@Get("sector-records/unit/:unitId")
	@ApiOkResponse({ type: SectorReportResponse })
	async sectorRecordReportByUnit(
		@Param("unitId") unitId: string,
		@Query() filters: UnitSectorReportFilters,
	): Promise<SectorReportResponse> {
		return await this.reportService.getSectorRecordReportByUnit(
			unitId,
			filters,
		);
	}
}
