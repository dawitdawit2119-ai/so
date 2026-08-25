import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MimeType } from "@/so/entities/shared/mime-type.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Repository } from "typeorm";

@Injectable()
export class MimeTypeRepository extends TExtraCrudRepository<MimeType> {
	constructor(
		@InjectRepository(MimeType)
		private readonly mimeTypeRepository: Repository<MimeType>,
	) {
		super(mimeTypeRepository, "fileTypeId");
	}
}
