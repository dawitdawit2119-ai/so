import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { SystemSetting } from "@/so/entities/iam/system-setting/system-setting.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Injectable } from "@nestjs/common";
import { CreateSystemSettingDto } from "../dtos/system-setting.dto";

@Injectable()
export class SystemSettingRepository extends TEntityCrudRepository<SystemSetting> {
	constructor(
		@InjectRepository(SystemSetting)
		private readonly repo: Repository<SystemSetting>,
	) {
		super(repo);
	}

	async bulkCreate(items: CreateSystemSettingDto[]): Promise<SystemSetting[]> {
		const entities = this.repo.create(items);
		return this.repo.save(entities);
	}

	async findOneByKey(key: string): Promise<SystemSetting | null> {
		return await this.repo.findOne({
			where: {
				key,
			},
		});
	}
}
