import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { SocialMedia } from "@/so/entities/cms/social-media.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class SocialMediaRepository extends FileCrudRepository<SocialMedia> {
	constructor(
		@InjectRepository(SocialMedia)
		private readonly socialMediaRepository: Repository<SocialMedia>,
	) {
		super(socialMediaRepository);
	}
}
