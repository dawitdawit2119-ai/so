import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Announcement } from "@/so/entities/cms/announcement.entity";

@Injectable()
export class AnnouncementRepository extends FileCrudRepository<Announcement> {
	constructor(
		@InjectRepository(Announcement)
		private readonly announcementRepository: Repository<Announcement>,
	) {
		super(announcementRepository);
	}
}
