import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { SocialMediaPostAccountMapping } from "@/so/entities/social-media/social-media-post-account-mapping.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class SocialMediaPostAccountMappingRepository extends TExtraCrudRepository<SocialMediaPostAccountMapping> {
	constructor(
		@InjectRepository(SocialMediaPostAccountMapping)
		private readonly socialMediaPostAccountMappingRepository: Repository<SocialMediaPostAccountMapping>,
	) {
		super(socialMediaPostAccountMappingRepository, "socialMediaPostId");
	}
}
