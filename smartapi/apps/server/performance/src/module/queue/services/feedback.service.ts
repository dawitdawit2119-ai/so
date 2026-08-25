import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { FeedbackRepository } from "../repositories/feedback.repository";
import { Feedback } from "@/so/entities/performance/queue/feedback.entity";

@Injectable()
export class FeedbackService extends TExtraCrudService<Feedback> {
	constructor(
		private readonly feedbackRepository: FeedbackRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(feedbackRepository, rmsRMQClient);
	}
}
