import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Inject, Injectable } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { OkrReportRepository } from "../repositories/okr-report.repository";
import { OkrDashboardReportRepository } from "../repositories/okr-dashboard-report.repository";
import { OkrReport } from "@/so/entities/performance/okr/okr-report.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateAuditCommand } from "@/so/utils/dtos/audit.dto";
import { getEthiopianRange } from "@/so/utils/date-convertor";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";
import {
	buildEmployeeDashboardFilter,
	buildGoalRoleDashboardFilter,
	buildTeamLeadDashboardFilter,
} from "../utils/okr-dashboard-filter.util";
import {
	TOkrDashboardResult,
	TOkrEmployeeDashboardResult,
	TOkrTeamLeadDashboardResult,
} from "../utils/types/okr-dashboard-report.type";
import {
	OkrReportParamsDto,
	OkrReportRequestDto,
} from "../dtos/request/okr-report.dto";

@Injectable()
export class OkrReportService extends TExtraCrudService<OkrReport> {
	constructor(
		private readonly okrReportRepository: OkrReportRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly okrDashboardReportRepository: OkrDashboardReportRepository,
	) {
		super(okrReportRepository, rmsRMQClient);
	}

	async create(itemData: OkrReportRequestDto, user: TCurrentUser) {
		const date = await getEthiopianRange(itemData.timeframe, {
			ethYear: itemData.year,
			ethMonth: itemData.month,
			ethWeek: itemData.week,
		});
		const resp = await this.okrReportRepository.create({
			...itemData,
			employeePositionId: user.employee.position.employeePositionId,
			userId: user.id,
			startDate: date.gregorian.start,
			endDate: date.gregorian.end,
			amharicStartDate: date.ethiopian.start,
			amharicEndDate: date.ethiopian.end,
		});

		return resp;
	}

	async findMine(
		planYearId: string,
		query: OkrReportParamsDto,
		user: TCurrentUser,
	) {
		query.employeePositionId = user.employee.position.employeePositionId;
		return await this.okrReportRepository.findAll(planYearId, query);
	}

	async findMyTeam(
		planYearId: string,
		query: OkrReportParamsDto,
		user: TCurrentUser,
	) {
		query.parentPositionId = user.employee.position.id;
		return await this.okrReportRepository.findAll(planYearId, query);
	}

	async getDeputyDashboard(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	): Promise<TOkrDashboardResult> {
		return await this.okrDashboardReportRepository.getDeputyDashboard(
			buildGoalRoleDashboardFilter(planYearId, query, user),
		);
	}

	async getTeamLeadDashboard(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	): Promise<TOkrTeamLeadDashboardResult> {
		return await this.okrDashboardReportRepository.getTeamLeadDashboard(
			buildTeamLeadDashboardFilter(planYearId, query, user),
		);
	}

	async getDirectorDashboard(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	): Promise<TOkrDashboardResult> {
		return await this.okrDashboardReportRepository.getDirectorDashboard(
			buildGoalRoleDashboardFilter(planYearId, query, user),
		);
	}

	async getEmployeeDashboard(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	): Promise<TOkrEmployeeDashboardResult> {
		return await this.okrDashboardReportRepository.getEmployeeDashboard(
			buildEmployeeDashboardFilter(planYearId, query, user),
		);
	}
}
