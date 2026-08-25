import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Resource } from "@/so/entities/record/template/resource.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class ResourceRepository extends FileCrudRepository<Resource> {
	constructor(
		@InjectRepository(Resource)
		private readonly resourceRepository: Repository<Resource>,
	) {
		super(resourceRepository, "resourceTypeId");
	}
}
