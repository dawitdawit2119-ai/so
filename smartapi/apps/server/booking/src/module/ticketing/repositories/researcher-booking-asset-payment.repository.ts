import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResearcherBookingAssetPayment } from "@/so/entities/ticketing/researcher-booking-asset-payment.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class ResearcherBookingAssetPaymentRepository extends TExtraCrudRepository<ResearcherBookingAssetPayment> {
	constructor(
		@InjectRepository(ResearcherBookingAssetPayment)
		private readonly researcherBookingAssetPaymentRepository: Repository<ResearcherBookingAssetPayment>,
	) {
		super(
			researcherBookingAssetPaymentRepository,
			"researcherBookingPaymentId",
		);
	}
}
