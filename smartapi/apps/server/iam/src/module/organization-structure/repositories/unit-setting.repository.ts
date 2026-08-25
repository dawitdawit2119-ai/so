import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { UnitSetting } from "@/so/entities/iam/organization-structure/unit-setting.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Injectable } from "@nestjs/common";

@Injectable()
export class UnitSettingRepository extends TExtraCrudRepository<UnitSetting> {
	constructor(
		@InjectRepository(UnitSetting)
		private readonly repo: Repository<UnitSetting>,
	) {
		super(repo, "unitId");
	}
}
