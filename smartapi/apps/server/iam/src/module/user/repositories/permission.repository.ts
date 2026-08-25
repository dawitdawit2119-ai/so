import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import type { Repository } from "typeorm";
import { PermissionQueryDto } from "../dtos/permission.dto";

@Injectable()
export class PermissionRepository extends TEntityCrudRepository<Permission> {
	constructor(
		@InjectRepository(Permission)
		private readonly userRepo: Repository<Permission>,
	) {
		super(userRepo);
	}

	async findAll(query: PermissionQueryDto) {
		const qb = this.userRepo
			.createQueryBuilder("permission")
			.leftJoinAndSelect("permission.application", "application");

		if (query.applicationId) {
			qb.andWhere("permission.applicationId = :applicationId", {
				applicationId: query.applicationId,
			});
		}

		if (query.search) {
			qb.andWhere(
				`permission.name->>'am' ILIKE :search OR permission.name->>'en' ILIKE :search`,
				{ search: `%${query.search}%` },
			);
		}

		if (query.skip !== undefined) qb.skip(query.skip);
		if (query.take !== undefined) qb.take(query.take);
		if (query.order) {
			for (const [key, dir] of Object.entries(query.order)) {
				qb.addOrderBy(`permission.${key}`, dir as "ASC" | "DESC");
			}
		}

		const [items, count] = await qb.getManyAndCount();

		return { count, items };
	}
}
