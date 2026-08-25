import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";
import { EmployeeStampService } from "../service/stamp.service";
import { EmployeeStampDto } from "../dto/stamp.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EBase64Type } from "@/so/modules/minio/minio.type";

const options: TEntityCrudOptions = {
	createDto: EmployeeStampDto,
	maxFileSize: 2 * 1024 * 1024,
	fileTypes: [
		EBase64Type.PNG,
		EBase64Type.JPG,
		EBase64Type.JPEG,
		EBase64Type.SVG,
	],
};

@Controller("employee-stamps")
@ApiTags("Employee Stamps")
@ApiBearerAuth()
export class EmployeeStampController extends FileCrudController<EmployeeStamp>(
	options,
) {
	constructor(protected readonly employeeStampService: EmployeeStampService) {
		super(employeeStampService);
	}

	@Get("mine")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async fineEmployeeStamps(
		@QueryParams() query: QueryParamsDto<Employee>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeeStampService.fineEmployeeStamps(query, user);
	}
}
