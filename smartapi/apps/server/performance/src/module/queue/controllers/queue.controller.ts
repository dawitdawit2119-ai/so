import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { QueueService } from "../services/queue.service";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { QueuePramsDto, QueueRequestDto } from "../dtos/request/queue.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { ExecutionRequestDto } from "../dtos/request/execution.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: QueueRequestDto,
	updateDto: QueueRequestDto,
};

@Controller({ path: "queues", version: "1" })
@ApiTags("Queues")
export class QueueController extends TExtraCrudController<Queue>(options) {
	constructor(private readonly queueService: QueueService) {
		super(queueService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() query: QueuePramsDto,
		@QueryParams({
			order: {
				positionInQueue: "ASC",
			},
		})
		queryParams: QueuePramsDto,
	) {
		return await this.queueService.findAll(param.id, {
			...query,
			...queryParams,
		});
	}

	@Post(":id/start")
	async startExecution(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.queueService.startExecution(param.id, user);
	}

	@Post(":id/end")
	async endQueue(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.queueService.endQueue(param.id, user);
	}

	@Post("/:id/cancel")
	async stopExecution(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.queueService.cancelQueue(param.id, user);
	}
}
