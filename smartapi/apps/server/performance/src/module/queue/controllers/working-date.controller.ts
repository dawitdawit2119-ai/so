import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { WorkingDay } from "@/so/entities/performance/queue/working-date.entity";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { WorkingDayService } from "../services/working-date.service";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { WorkingDayRequestDto } from "../dtos/request/working-date.dto";

const options: TEntityCrudOptions = {
	createDto: WorkingDayRequestDto,
	updateDto: WorkingDayRequestDto,
};

@Controller({ path: "working-days", version: "1" })
@ApiTags("Working Days")
export class WorkingDayController extends TEntityCrudController<WorkingDay>(
	options,
) {
	constructor(private readonly workingDayService: WorkingDayService) {
		super(workingDayService);
	}
}
