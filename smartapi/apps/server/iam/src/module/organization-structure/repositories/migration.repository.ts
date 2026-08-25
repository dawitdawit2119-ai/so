import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { UnitDto } from "../dtos/unit.dto";
import { EntityManager } from "typeorm/entity-manager/EntityManager";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { toSnakeCase } from "../services/migration.service";

@Injectable()
export class MigrationRepository {
	constructor(
		@InjectRepository(Unit)
		private readonly unitRepo: Repository<Unit>,
		@InjectRepository(Organization)
		private readonly organizationRepo: Repository<Organization>,
	) {}

	async createOrganization(
		manager: EntityManager,
		payload: { orgTypeId: string; orgName: string },
	) {
		const organizationExists = await manager.findOne(Organization, {
			where: { key: payload.orgName },
		});

		if (organizationExists) {
			return organizationExists;
		}
		const organization = this.organizationRepo.create({
			organizationTypeId: payload.orgTypeId,
			name: {
				am: payload.orgName,
			},
			key: toSnakeCase(payload.orgName),
		});
		await manager.getRepository(Organization).insert(organization);
		return organization;
	}
}
