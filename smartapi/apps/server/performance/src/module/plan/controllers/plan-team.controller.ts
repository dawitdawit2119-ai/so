import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PlanTeamRequestDto } from "../dtos/request/plan-team.dto";
import { PlanTeamResponseDto } from "../dtos/response/plan-team.dto";
import { PlanTeam } from "@/so/entities/performance/plan/plan-team.entity";
import { PlanTeamService } from "../services/plan-team.service";

const options: TEntityCrudOptions = {
	createDto: PlanTeamRequestDto,
	updateDto: PlanTeamRequestDto,
	responseDto: PlanTeamResponseDto,
};

@Controller("plan-teams")
@ApiTags("Plan Teams")
@ApiBearerAuth()
export class PlanTeamController extends TExtraCrudController<PlanTeam>(
	options,
) {
	constructor(protected readonly planTeamService: PlanTeamService) {
		super(planTeamService);
	}
}
