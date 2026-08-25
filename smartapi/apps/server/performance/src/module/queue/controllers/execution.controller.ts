import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	Body,
	Controller,
	Get,
	MethodNotAllowedException,
	NotImplementedException,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ExecutionService } from "../services/execution.service";
import { Execution } from "@/so/entities/performance/queue/execution.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	ExecutionParamsDto,
	ExecutionRequestDto,
} from "../dtos/request/execution.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { QueuePramsDto } from "../dtos/request/queue.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";

const options: TEntityCrudOptions = {
	createDto: ExecutionRequestDto,
	updateDto: ExecutionRequestDto,
};

@Controller({ path: "executions", version: "1" })
@ApiTags("Executions")
export class ExecutionController extends TExtraCrudController<Execution>(
	options,
) {
	constructor(private readonly executionService: ExecutionService) {
		super(executionService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() query: ExecutionParamsDto,
	) {
		return await this.executionService.findAll(param.id, query);
	}

	@Get("my-active")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async myActiveExecution(@CurrentUser() user: TCurrentUser) {
		return await this.executionService.myActiveExecution(user);
	}

	@Post("call")
	async callExecution(@CurrentUser() user: TCurrentUser) {
		return this.executionService.callExecution(user);
	}

	@Post("start")
	async startExecution(
		@Body() executionRequestDto: ExecutionRequestDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.executionService.startExecution(executionRequestDto, user);
	}

	@Patch("finish/:id")
	async finishExecution(
		@Param() idPayloadDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.executionService.finishExecution(idPayloadDto.id, user);
	}

	@Patch("end/:id")
	async endExecution(
		@Param() idPayloadDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.executionService.endExecution(idPayloadDto.id, user);
	}

	@Patch("transfer/:id")
	async transferExecution(
		@Param() idPayloadDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		throw new NotImplementedException();
	}

	@Patch("restart/:id")
	async restartExecution(
		@Param() idPayloadDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		throw new NotImplementedException();
	}
}
