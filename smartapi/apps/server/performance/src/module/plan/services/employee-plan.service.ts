import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { EmployeePlanRepository } from "../repositories/employee-plan.repository";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateAuditCommand } from "@/so/utils/dtos/audit.dto";
import {
	EmployeePlanParamsDto,
	EmployeePlanRequestDto,
} from "../dtos/request/employee-plan.dto";
import { DataSource } from "typeorm";
import { PositionService } from "@/so/entities/performance/plan/position-service.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class EmployeePlanService extends TExtraCrudService<EmployeePlan> {
	constructor(
		private readonly employeePlanRepository: EmployeePlanRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly dataSource: DataSource,
	) {
		super(employeePlanRepository, rmsRMQClient);
	}

	async create(itemData: EmployeePlan, user: TCurrentUser) {
		if (itemData.parentEmployeePlanId) {
			itemData.employeePositionId = user.employee.position.employeePositionId;
		}
		const resp = await this.employeePlanRepository.create(
			itemData,
			undefined,
			user,
		);
		const auditItems: CreateAuditCommand[] = [];

		return resp;
	}

	async findSubEmployeePlans(
		parentEmployeePlanId: string,
		query?: QueryParamsDto<EmployeePlan>,
		user?: TCurrentUser,
	) {
		return await this.employeePlanRepository.getWeeklyPlans(
			parentEmployeePlanId,
			query,
		);
	}

	async getMine(query: EmployeePlanParamsDto, user: TCurrentUser) {
		query.employeePositionId = user.employee.position.employeePositionId;
		return await this.employeePlanRepository.getMineEmployeePlan(query);
	}

	async findPlanEmployeePlans(
		planId: string,
		query?: QueryParamsDto<EmployeePosition>,
		user?: TCurrentUser,
	) {
		return await this.employeePlanRepository.findPlanEmployeePlans(
			planId,
			query,
		);
	}
}
