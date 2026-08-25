import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Event } from "@/so/entities/cms/event.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class EventRepository extends FileCrudRepository<Event> {
	constructor(
		@InjectRepository(Event)
		private readonly eventRepository: Repository<Event>,
	) {
		super(eventRepository);
	}
}
