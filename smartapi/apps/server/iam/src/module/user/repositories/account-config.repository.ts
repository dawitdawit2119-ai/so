import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { AccountConfiguration } from "@/so/entities/iam/user/account-config.entity";

@Injectable()
export class AccountConfigurationRepository extends TExtraCrudRepository<AccountConfiguration> {
	constructor(
		@InjectRepository(AccountConfiguration)
		private readonly accountConfigurationRepository: Repository<AccountConfiguration>,
	) {
		super(accountConfigurationRepository, "userId");
	}
}
