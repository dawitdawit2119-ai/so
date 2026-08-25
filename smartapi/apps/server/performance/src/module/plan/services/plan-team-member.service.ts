import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { PlanTeamMemberRepository } from "../repositories/plan-team-member.repository";
import { PlanTeamMemberBulkCreateRequestDto } from "../dtos/request/plan-team-member.dto";
import { PlanTeamMember } from "@/so/entities/performance/plan/plan-team-member.entity";

@Injectable()
export class PlanTeamMemberService extends TExtraCrudService<PlanTeamMember> {
	constructor(
		private readonly planTeamMemberRepository: PlanTeamMemberRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(planTeamMemberRepository, rmsRMQClient);
	}

	async bulkCreate(
		planTeamMemberBulkCreateRequestDto: PlanTeamMemberBulkCreateRequestDto,
	) {
		return this.planTeamMemberRepository.bulkCreate(
			planTeamMemberBulkCreateRequestDto,
		);
	}
}
