import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PlanYearRequestDto } from "../dtos/request/plan-year.dto";
import { PlanYearResponseDto } from "../dtos/response/plan-year.dto";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import { PlanYearService } from "../services/plan-year.service";

const options: TEntityCrudOptions = {
	createDto: PlanYearRequestDto,
	updateDto: PlanYearRequestDto,
	responseDto: PlanYearResponseDto,
};

@Controller("plan-years")
@ApiTags("Plan Years")
@ApiBearerAuth()
export class PlanYearController extends TExtraCrudController<PlanYear>(
	options,
) {
	constructor(protected readonly planService: PlanYearService) {
		super(planService);
	}
}
