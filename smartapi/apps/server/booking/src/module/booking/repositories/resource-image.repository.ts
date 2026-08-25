import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ResourceImage } from "@/so/entities/booking/resource-image.entity";

@Injectable()
export class ResourceImageRepository extends FileCrudRepository<ResourceImage> {
	constructor(
		@InjectRepository(ResourceImage)
		private readonly resourceImageRepository: Repository<ResourceImage>,
	) {
		super(resourceImageRepository, "resourceId");
	}
}
