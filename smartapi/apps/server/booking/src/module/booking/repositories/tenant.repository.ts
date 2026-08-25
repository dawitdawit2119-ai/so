import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Tenant } from "@/so/entities/booking/tenant.entity";

@Injectable()
export class TenantRepository extends TEntityCrudRepository<Tenant> {
	constructor(
		@InjectRepository(Tenant) private readonly tenantRepo: Repository<Tenant>,
	) {
		super(tenantRepo);
	}
}
