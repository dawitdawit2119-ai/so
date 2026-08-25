import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { ResourceDiscount } from "@/so/entities/booking/resource-discount.entity";

@Injectable()
export class ResourceDiscountRepository extends TExtraCrudRepository<ResourceDiscount> {
	constructor(
		@InjectRepository(ResourceDiscount)
		private readonly userRepo: Repository<ResourceDiscount>,
	) {
		super(userRepo, "resourceId");
	}
}
