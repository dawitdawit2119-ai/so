import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { SocialMediaPost } from "@/so/entities/social-media/social-media-post.entity";
import { SocialMediaPostAccountMapping } from "@/so/entities/social-media/social-media-post-account-mapping.entity";
import { SocialMediaPostAccountMappingDto } from "../dtos/social-media-post-account-mapping.dto";

@Injectable()
export class SocialMediaPostRepository extends FileCrudRepository<SocialMediaPost> {
	constructor(
		@InjectRepository(SocialMediaPost)
		private readonly socialMediaPostRepository: Repository<SocialMediaPost>,
		@InjectRepository(SocialMediaPostAccountMapping)
		private readonly socialMediaPostAccountMappingRepository: Repository<SocialMediaPostAccountMapping>,
	) {
		super(socialMediaPostRepository);
	}

	async create(
		itemData: SocialMediaPost & {
			socialMediaAccounts: SocialMediaPostAccountMappingDto[];
		},
	): Promise<SocialMediaPost> {
		itemData.mappings = itemData.socialMediaAccounts?.map(
			(socialMediaAccount) =>
				this.socialMediaPostAccountMappingRepository.create({
					...socialMediaAccount,
					tenantId: itemData.tenantId,
				}),
		);
		const items = this.socialMediaPostRepository.create(itemData);
		await this.socialMediaPostRepository.save(items);
		return items;
	}
}
