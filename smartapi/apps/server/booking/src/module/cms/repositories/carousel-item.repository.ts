import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CarouselItem } from "@/so/entities/cms/carousel-item.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class CarouselItemRepository extends FileCrudRepository<CarouselItem> {
	constructor(
		@InjectRepository(CarouselItem)
		private readonly carouselRepository: Repository<CarouselItem>,
	) {
		super(carouselRepository);
	}
}
