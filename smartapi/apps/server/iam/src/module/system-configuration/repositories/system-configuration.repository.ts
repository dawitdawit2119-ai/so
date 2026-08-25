import { SystemConfiguration } from "@/so/entities/iam/system-configuration/system-configuration.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

@Injectable()
export class SystemConfigurationRepository extends TEntityCrudRepository<SystemConfiguration> {
	constructor(
		@InjectRepository(SystemConfiguration)
		private readonly systemConfigurationRepo: Repository<SystemConfiguration>,
	) {
		super(systemConfigurationRepo);
	}

	async getConfig(): Promise<SystemConfiguration | null> {
		return this.systemConfigurationRepo.findOne({ where: {} });
	}

	async getDefaultPassword(): Promise<string | undefined> {
		const config = await this.getConfig();
		return config?.isDefaultPasswordEnabled
			? config.defaultPassword
			: undefined;
	}
}
