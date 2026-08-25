import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { RecordCommonRemark } from "@/so/entities/record/record/record-common-remark.entity";

@Injectable()
export class RecordCommonRemarkRepository extends TExtraCrudRepository<RecordCommonRemark> {
	constructor(
		@InjectRepository(RecordCommonRemark)
		private readonly recordCommonRemarkRepository: Repository<RecordCommonRemark>,
	) {
		super(recordCommonRemarkRepository, "unitId");
	}
}
