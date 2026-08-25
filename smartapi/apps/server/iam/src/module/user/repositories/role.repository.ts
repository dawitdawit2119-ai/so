import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Role } from "@/so/entities/iam/user/role.entity";
import type { Repository } from "typeorm";

@Injectable()
export class RoleRepository extends TEntityCrudRepository<Role> {
	constructor(
		@InjectRepository(Role) private readonly userRepo: Repository<Role>,
	) {
		super(userRepo);
	}
}
