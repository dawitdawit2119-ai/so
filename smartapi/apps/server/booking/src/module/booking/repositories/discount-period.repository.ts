import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { DiscountPeriod } from "@/so/entities/booking/discount-period.entity";

@Injectable()
export class DiscountPeriodRepository extends TExtraCrudRepository<DiscountPeriod> {
	constructor(
		@InjectRepository(DiscountPeriod)
		private readonly userRepo: Repository<DiscountPeriod>,
	) {
		super(userRepo, "tenantId");
	}
}
