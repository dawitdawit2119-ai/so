import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { Feedback } from "@/so/entities/performance/queue/feedback.entity";

@Injectable()
export class FeedbackRepository extends TExtraCrudRepository<Feedback> {
	constructor(
		@InjectRepository(Feedback)
		private readonly feedbackRepository: Repository<Feedback>,
	) {
		super(feedbackRepository, "executionId");
	}
}
