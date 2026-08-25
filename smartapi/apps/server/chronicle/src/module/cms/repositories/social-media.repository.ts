import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { SocialMedia } from "@/so/entities/chronicle/cms/social-media.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { SocialMediaParams } from "../dtos/social-media.dto";

@Injectable()
export class SocialMediaRepository extends TExtraCrudRepository<SocialMedia> {
	constructor(
		@InjectRepository(SocialMedia)
		private readonly socialMediaRepository: Repository<SocialMedia>,
	) {
		super(socialMediaRepository, "unitId");
	}

	async findAllSocialMedia(
		parentId: string,
		query?: QueryParamsDto<SocialMedia>,
		socialMediaQuery?: SocialMediaParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: SocialMedia[] }> {
		const repo = manager
			? manager.getRepository<SocialMedia>(
					this.socialMediaRepository.metadata.target,
				)
			: this.socialMediaRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = socialMediaQuery || {};

		const [items, count] = await repo.findAndCount({
			where: {
				unitId: parentId,
				isActive,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
