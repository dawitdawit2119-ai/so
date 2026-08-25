import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FileType } from "@/so/entities/shared/file-type.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Repository } from "typeorm";

@Injectable()
export class FileTypeRepository extends TEntityCrudRepository<FileType> {
	constructor(
		@InjectRepository(FileType)
		private readonly fileTypeRepository: Repository<FileType>,
	) {
		super(fileTypeRepository);
	}
}
