import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateTestimonialDto,
	UpdateTestimonialDto,
} from "../dtos/testimonial.dto";
import { Testimonial } from "@/so/entities/cms/testimonial.entity";
import { TestimonialService } from "../services/testimonial.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateTestimonialDto,
	updateDto: UpdateTestimonialDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "testimonials", version: "1" })
@ApiTags("CMS: Testimonial")
@ApiBearerAuth()
export class TestimonialController extends FileCrudController<Testimonial>(
	options,
) {
	constructor(protected readonly testimonialService: TestimonialService) {
		super(testimonialService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.testimonialService.findAll(query);
	}
}
