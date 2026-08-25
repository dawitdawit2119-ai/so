import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { EventCategory } from "@/so/entities/cms/event-category.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class EventCategoryRepository extends FileCrudRepository<EventCategory> {
	constructor(
		@InjectRepository(EventCategory)
		private readonly eventCategoryRepository: Repository<EventCategory>,
	) {
		super(eventCategoryRepository);
	}
}
