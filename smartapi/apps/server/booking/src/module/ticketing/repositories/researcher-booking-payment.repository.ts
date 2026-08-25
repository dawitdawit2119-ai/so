import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResearcherBookingPayment } from "@/so/entities/ticketing/researcher-booking-payment.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class ResearcherBookingPaymentRepository extends TExtraCrudRepository<ResearcherBookingPayment> {
	constructor(
		@InjectRepository(ResearcherBookingPayment)
		private readonly researcherBookingPaymentRepository: Repository<ResearcherBookingPayment>,
	) {
		super(researcherBookingPaymentRepository, "researcherBookingId");
	}
}
