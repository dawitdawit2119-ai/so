import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UnitConfigurationExtension } from "../../../entities/iam/organization-structure/unit-configuration-extension.entity";
import { UnitConfigurationExtensionDto } from "../dtos/unit-configuration-extension.dto";

@Injectable()
export class UnitConfigurationExtensionRepository {
	constructor(
		@InjectRepository(UnitConfigurationExtension)
		private readonly unitRepo: Repository<UnitConfigurationExtension>,
	) {}
	async create(
		data: UnitConfigurationExtensionDto,
	): Promise<UnitConfigurationExtension> {
		const configuration = this.unitRepo.create(data);
		return this.unitRepo.save(configuration);
	}

	async update(
		id: string,
		data: UnitConfigurationExtensionDto,
	): Promise<UnitConfigurationExtension> {
		const configuration = await this.unitRepo.preload({ id, ...data });
		if (!configuration) {
			throw new NotFoundException("Unit configuration not found");
		}

		return this.unitRepo.save(configuration);
	}
}
