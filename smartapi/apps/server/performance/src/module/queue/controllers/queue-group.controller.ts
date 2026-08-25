import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { QueueGroup } from "@/so/entities/performance/queue/queue-group.entity";
import { QueueGroupService } from "../services/queue-group.service";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { QueueGroupRequestDto } from "../dtos/request/queue-group.dto";

const options: TEntityCrudOptions = {
	createDto: QueueGroupRequestDto,
	updateDto: QueueGroupRequestDto,
};

@Controller({ path: "queue-groups", version: "1" })
@ApiTags("Queue Groups")
export class QueueGroupController extends TExtraCrudController<QueueGroup>(
	options,
) {
	constructor(private readonly queueGroupService: QueueGroupService) {
		super(queueGroupService);
	}
}
