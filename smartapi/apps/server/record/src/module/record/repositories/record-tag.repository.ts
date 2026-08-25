import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { RecordTag } from "@/so/entities/record/record/record-tag.entity";

@Injectable()
export class RecordTagRepository extends TExtraCrudRepository<RecordTag> {
	constructor(
		@InjectRepository(RecordTag)
		private readonly recordTagRepository: Repository<RecordTag>,
	) {
		super(recordTagRepository, "unitId");
	}
}
