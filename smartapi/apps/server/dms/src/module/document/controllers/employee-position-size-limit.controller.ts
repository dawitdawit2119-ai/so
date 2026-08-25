import { EmployeePositionSizeLimit } from "@/so/entities/dms/storage-limit/employee-position-size-limit.entity";
import {
	type TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EmployeePositionSizeLimitDto } from "../dtos/size-limit.dto";
import { EmployeePositionSizeLimitService } from "../services/employee-position-size-limit.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "EmployeePositionSizeLimit" },
	createDto: EmployeePositionSizeLimitDto,
	updateDto: EmployeePositionSizeLimitDto,
};

@Controller({ path: "employee-position-size-limits", version: "1" })
@ApiTags("Employee Position Size Limits")
@ApiBearerAuth()
export class EmployeePositionSizeLimitController extends TExtraCrudController<EmployeePositionSizeLimit>(
	options,
) {
	constructor(
		private readonly employeePositionSizeLimitService: EmployeePositionSizeLimitService,
	) {
		super(employeePositionSizeLimitService);
	}
}
