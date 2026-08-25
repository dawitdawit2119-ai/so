import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Researcher } from "@/so/entities/ticketing/researcher.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ResearcherRepository extends TEntityCrudRepository<Researcher> {
	constructor(
		@InjectRepository(Researcher)
		private readonly researcherRepository: Repository<Researcher>,
	) {
		super(researcherRepository);
	}
}
