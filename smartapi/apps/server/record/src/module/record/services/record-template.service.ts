import { Inject, Injectable } from "@nestjs/common";
import { RecordTemplateRepository } from "../repositories/record-template.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { RecordTemplate } from "@/so/entities/record/record/record-template.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import type { GlobalRecordTemplateDto } from "../dtos/record-template.dto";

@Injectable()
export class RecordTemplateService extends TExtraCrudService<RecordTemplate> {
	constructor(
		private readonly recordTemplateRepository: RecordTemplateRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(recordTemplateRepository, rmsRMQClient);
	}

	async createGlobal(itemData: GlobalRecordTemplateDto, user: TCurrentUser) {
		const { key, body, sincerelyText, subject, name, locale } = itemData;
		return await this.recordTemplateRepository.createGlobalTemplate({
			key,
			body,
			sincerelyText,
			subject,
			name,
			locale,
		});
	}

	async updateGlobal(
		templateId: string,
		templateData: GlobalRecordTemplateDto,
	) {
		return await this.recordTemplateRepository.updateGlobalTemplate(
			templateId,
			templateData,
		);
	}

	async findAllGlobal(query: QueryParamsDto<RecordTemplate>) {
		return await this.recordTemplateRepository.findAllGlobal(query);
	}

	async adoptGlobalTemplateToUnit(
		payload: {
			templateId: string;
			headerId?: string;
			footerId?: string;
		},
		user: TCurrentUser,
	) {
		return await this.recordTemplateRepository.adoptGlobalTemplateToUnit(
			payload,
			user.employee.unitId,
		);
	}
}
