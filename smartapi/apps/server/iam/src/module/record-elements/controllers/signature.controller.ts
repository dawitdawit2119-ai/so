import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EmployeeSignatureService } from "../service/signature.service";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { EmployeeSignatureDto } from "../dto/signature.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EBase64Type } from "@/so/modules/minio/minio.type";

const options: TEntityCrudOptions = {
	createDto: EmployeeSignatureDto,
	maxFileSize: 2 * 1024 * 1024,
	fileTypes: [
		EBase64Type.PNG,
		EBase64Type.JPG,
		EBase64Type.JPEG,
		EBase64Type.SVG,
	],
};

@Controller("signatures")
@ApiTags("Employee Signatures")
@ApiBearerAuth()
export class EmployeeSignatureController extends FileCrudController<EmployeeSignature>(
	options,
) {
	constructor(
		protected readonly employeeSignatureService: EmployeeSignatureService,
	) {
		super(employeeSignatureService);
	}

	@Get("mine")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async fineEmployeeSignatures(
		@QueryParams() query: QueryParamsDto<EmployeeSignature>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeeSignatureService.fineEmployeeSignatures(
			query,
			user,
		);
	}
}
