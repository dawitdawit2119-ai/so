import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PaymentType } from "@/so/entities/booking/payment-type.entity";

@Injectable()
export class PaymentTypeRepository extends TExtraCrudRepository<PaymentType> {
	constructor(
		@InjectRepository(PaymentType)
		private readonly userRepo: Repository<PaymentType>,
	) {
		super(userRepo, "tenantId");
	}
}
