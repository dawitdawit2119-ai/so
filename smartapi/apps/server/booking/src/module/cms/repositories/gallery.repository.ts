import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Gallery } from "@/so/entities/cms/gallery.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class GalleryRepository extends FileCrudRepository<Gallery> {
	constructor(
		@InjectRepository(Gallery)
		private readonly galleryRepository: Repository<Gallery>,
	) {
		super(galleryRepository);
	}
}
