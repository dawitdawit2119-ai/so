import { Injectable } from "@nestjs/common";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { Seal } from "@/so/entities/iam/record-element/seal.entity";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class SealRepository extends FileCrudRepository<Seal> {
	constructor(
		@InjectRepository(Seal)
		private readonly sealRepository: Repository<Seal>,
	) {
		super(sealRepository, "unitId");
	}
}
