import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Payment } from "@/so/entities/booking/payment.entity";

@Injectable()
export class PaymentRepository extends TExtraCrudRepository<Payment> {
	constructor(
		@InjectRepository(Payment)
		private readonly userRepo: Repository<Payment>,
	) {
		super(userRepo, "paymentScheduleId");
	}
}
