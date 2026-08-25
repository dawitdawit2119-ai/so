import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FeedbackService } from "../services/feedback.service";
import { Feedback } from "@/so/entities/performance/queue/feedback.entity";
import { FeedbackRequestDto } from "../dtos/request/feedback.dto";

const options: TEntityCrudOptions = {
	createDto: FeedbackRequestDto,
	updateDto: FeedbackRequestDto,
};

@Controller("feedbacks")
@ApiTags("Feedbacks")
@ApiBearerAuth()
export class FeedbackController extends TExtraCrudController<Feedback>(
	options,
) {
	constructor(protected readonly feedbackService: FeedbackService) {
		super(feedbackService);
	}
}
