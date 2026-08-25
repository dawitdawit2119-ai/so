import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PriceCondition } from "@/so/entities/booking/price-condition.entity";

@Injectable()
export class PriceConditionRepository extends TExtraCrudRepository<PriceCondition> {
	constructor(
		@InjectRepository(PriceCondition)
		private readonly userRepo: Repository<PriceCondition>,
	) {
		super(userRepo, "resourcePriceId");
	}
}
