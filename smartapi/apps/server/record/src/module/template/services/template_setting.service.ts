import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TemplateSettingRepository } from "../repositories/template_setting.repository";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { TemplateSettingsByUnitResponseDto } from "../dtos/template-settings-by-unit.response";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EntityManager } from "typeorm";

@Injectable()
export class TemplateSettingService extends TExtraCrudService<TemplateSetting> {
	constructor(
		private readonly templateSettingRepository: TemplateSettingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(templateSettingRepository, rmsRMQClient);
	}

	async findAllByUnitId(
		templateId: string,
		unitId: string,
		query?: QueryParamsDto<TemplateSetting>,
		manager?: EntityManager,
	): Promise<TemplateSettingsByUnitResponseDto> {
		return await this.templateSettingRepository.findAllByUnitId(
			templateId,
			unitId,
			query,
			manager,
		);
	}
}
