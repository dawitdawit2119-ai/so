import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Application } from "@/so/entities/iam/user/application.entity";
import type { Repository } from "typeorm";

@Injectable()
export class ApplicationRepository extends TEntityCrudRepository<Application> {
	constructor(
		@InjectRepository(Application)
		private readonly applicationRepo: Repository<Application>,
	) {
		super(applicationRepo);
	}
}
