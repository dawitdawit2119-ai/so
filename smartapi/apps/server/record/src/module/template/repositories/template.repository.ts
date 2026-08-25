import { Injectable } from "@nestjs/common";
import { DataSource, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Template } from "@/so/entities/record/template/template.entity";
import {
	loadTemplateByCode,
	loadTemplateById,
} from "../utils/load-template-settings";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";

@Injectable()
export class TemplateRepository extends TEntityCrudRepository<Template> {
	constructor(
		@InjectRepository(Template)
		private readonly templateRepository: Repository<Template>,
		private readonly dataSource: DataSource,
	) {
		super(templateRepository);
	}

	getSettingByTemplateId(templateId: string) {
		return loadTemplateById(this.templateRepository, templateId);
	}

	getByCode(templateCode: string) {
		return loadTemplateByCode(this.templateRepository, templateCode);
	}

	getUnitTemplateConfigurations(unitId: string) {
		return this.dataSource.getRepository(Unit).findOne({
			where: {
				id: unitId,
			},
			relations: {
				headers: true,
				footers: true,
				seals: true,
			},
		});
	}
}
