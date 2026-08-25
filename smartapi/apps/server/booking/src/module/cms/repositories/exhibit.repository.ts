import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Exhibit } from "@/so/entities/cms/exhibit.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class ExhibitRepository extends FileCrudRepository<Exhibit> {
	constructor(
		@InjectRepository(Exhibit)
		private readonly exhibitRepository: Repository<Exhibit>,
	) {
		super(exhibitRepository);
	}
}
