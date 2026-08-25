import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	PlanTeamMemberBulkCreateRequestDto,
	PlanTeamMemberRequestDto,
} from "../dtos/request/plan-team-member.dto";
import { PlanTeamMemberResponseDto } from "../dtos/response/plan-team-member.dto";
import { PlanTeamMember } from "@/so/entities/performance/plan/plan-team-member.entity";
import { PlanTeamMemberService } from "../services/plan-team-member.service";

const options: TEntityCrudOptions = {
	createDto: PlanTeamMemberRequestDto,
	updateDto: PlanTeamMemberRequestDto,
	responseDto: PlanTeamMemberResponseDto,
};

@Controller("plan-team-members")
@ApiTags("Plan Team Members")
@ApiBearerAuth()
export class PlanTeamMemberController extends TExtraCrudController<PlanTeamMember>(
	options,
) {
	constructor(protected readonly planTeamMemberService: PlanTeamMemberService) {
		super(planTeamMemberService);
	}

	@Post("bulk-create")
	async bulkCreate(
		@Body()
		planTeamMemberBulkCreateRequestDto: PlanTeamMemberBulkCreateRequestDto,
	) {
		return this.planTeamMemberService.bulkCreate(
			planTeamMemberBulkCreateRequestDto,
		);
	}
}
