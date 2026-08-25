import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResearcherBooking } from "@/so/entities/ticketing/researcher-booking.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class ResearcherBookingRepository extends TExtraCrudRepository<ResearcherBooking> {
	constructor(
		@InjectRepository(ResearcherBooking)
		private readonly researcherBookingRepository: Repository<ResearcherBooking>,
	) {
		super(researcherBookingRepository, "researcherId");
	}

	async create<T>(
		itemData: T,
	): Promise<ResearcherBooking | ResearcherBooking[]> {
		const items = this.researcherBookingRepository.create(itemData);
		const data = await this.researcherBookingRepository.save(items);
		return data;
	}
}
