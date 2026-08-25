import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { SocialMediaAccount } from "@/so/entities/social-media/social-media-account.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class SocialMediaAccountRepository extends TEntityCrudRepository<SocialMediaAccount> {
	constructor(
		@InjectRepository(SocialMediaAccount)
		private readonly socialMediaAccountRepository: Repository<SocialMediaAccount>,
	) {
		super(socialMediaAccountRepository);
	}
}
