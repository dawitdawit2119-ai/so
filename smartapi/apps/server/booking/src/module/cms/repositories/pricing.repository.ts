import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Pricing } from "@/so/entities/cms/pricing.entity";

@Injectable()
export class PricingRepository extends TEntityCrudRepository<Pricing> {
	constructor(
		@InjectRepository(Pricing)
		private readonly pricingRepo: Repository<Pricing>,
	) {
		super(pricingRepo);
	}
}
