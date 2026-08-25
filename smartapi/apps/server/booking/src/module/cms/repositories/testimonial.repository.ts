import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Testimonial } from "@/so/entities/cms/testimonial.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class TestimonialRepository extends FileCrudRepository<Testimonial> {
	constructor(
		@InjectRepository(Testimonial)
		private readonly testimonialRepository: Repository<Testimonial>,
	) {
		super(testimonialRepository);
	}
}
