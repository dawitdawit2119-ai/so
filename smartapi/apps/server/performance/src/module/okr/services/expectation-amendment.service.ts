import { Injectable } from "@nestjs/common";
import { ExpectationAmendmentRepository } from "../repositories/expectation-amendment.repository";
import { OkrDashboardCacheService } from "./okr-dashboard-cache.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ExpectationAmendmentRequestDto } from "../dtos/request/expectation-amendment.dto";
import { ExpectationAmendmentRejectDto } from "../dtos/request/expectation-amendment.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ExpectationAmendment } from "@/so/entities/performance/okr/expectation-amendment.entity";

@Injectable()
export class ExpectationAmendmentService {
	constructor(
		private readonly expectationAmendmentRepository: ExpectationAmendmentRepository,
		private readonly okrDashboardCacheService: OkrDashboardCacheService,
	) {}

	private invalidateDashboardCache() {
		this.okrDashboardCacheService.clear();
	}

	async request(body: ExpectationAmendmentRequestDto, user: TCurrentUser) {
		const result = await this.expectationAmendmentRepository.request({
			...body,
			employeePositionId: user.employee.position.employeePositionId,
			createdById: user.employee.position.employeePositionId,
		});
		this.invalidateDashboardCache();
		return result;
	}

	async approve(id: string, user: TCurrentUser) {
		const result = await this.expectationAmendmentRepository.approve(
			id,
			user.employee.position.id,
			user.employee.position.employeePositionId,
		);
		this.invalidateDashboardCache();
		return result;
	}

	async reject(
		id: string,
		body: ExpectationAmendmentRejectDto,
		user: TCurrentUser,
	) {
		const result = await this.expectationAmendmentRepository.reject(
			id,
			user.employee.position.id,
			user.employee.position.employeePositionId,
			body.rejectionRemark,
		);
		this.invalidateDashboardCache();
		return result;
	}

	async findPendingForApprover(
		planYearId: string,
		query: QueryParamsDto<ExpectationAmendment>,
		user: TCurrentUser,
	) {
		return this.expectationAmendmentRepository.findPendingForApprover(
			planYearId,
			user.employee.position.id,
			query,
		);
	}

	async findMine(
		query: QueryParamsDto<ExpectationAmendment>,
		user: TCurrentUser,
	) {
		return this.expectationAmendmentRepository.findMine(
			user.employee.position.employeePositionId,
			query,
		);
	}

	async findOne(id: string) {
		return this.expectationAmendmentRepository.findOne(id);
	}
}
