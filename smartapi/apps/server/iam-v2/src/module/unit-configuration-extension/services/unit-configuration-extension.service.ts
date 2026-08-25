import { Injectable } from "@nestjs/common";
import { UnitConfigurationExtension } from "../../../entities/iam/organization-structure/unit-configuration-extension.entity";
import { UnitConfigurationExtensionDto } from "../dtos/unit-configuration-extension.dto";
import { UnitConfigurationExtensionRepository } from "../repositories/unit-configuration-extension.repository";

@Injectable()
export class UnitConfigurationExtensionService {
	constructor(
		private readonly repository: UnitConfigurationExtensionRepository,
	) {}

	create(
		data: UnitConfigurationExtensionDto,
	): Promise<UnitConfigurationExtension> {
		return this.repository.create(data);
	}

	update(
		id: string,
		data: UnitConfigurationExtensionDto,
	): Promise<UnitConfigurationExtension> {
		return this.repository.update(id, data);
	}
}
