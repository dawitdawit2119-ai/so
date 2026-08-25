import { BadRequestException, Injectable } from "@nestjs/common";
import { IsNull, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { RecordTemplate } from "@/so/entities/record/record/record-template.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import type { GlobalRecordTemplateDto } from "../dtos/record-template.dto";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class RecordTemplateRepository extends TExtraCrudRepository<RecordTemplate> {
	constructor(
		@InjectRepository(RecordTemplate)
		private readonly recordTemplateRepository: Repository<RecordTemplate>,
	) {
		super(recordTemplateRepository, "unitId");
	}

	async createGlobalTemplate(templateData: GlobalRecordTemplateDto) {
		const template = this.recordTemplateRepository.create({
			...templateData,
			unitId: null,
		});

		return await this.recordTemplateRepository.insert(template);
	}

	async updateGlobalTemplate(
		templateId: string,
		templateData: GlobalRecordTemplateDto,
	) {
		const template = await this.recordTemplateRepository.findOne({
			where: {
				id: templateId,
				unitId: IsNull(),
			},
		});

		if (!template) {
			throw new BadRequestException("global_template_not_found");
		}

		(templateData as any).unitId = null;
		templateData.key = undefined;

		await safeSave<RecordTemplate>(
			this.recordTemplateRepository,
			{ id: templateId },
			templateData,
		);
	}

	async findAllGlobal(query: QueryParamsDto<RecordTemplate>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.recordTemplateRepository.findAndCount({
			where: {
				unitId: IsNull(),
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async adoptGlobalTemplateToUnit(
		payload: {
			templateId: string;
			headerId?: string;
			footerId?: string;
		},
		unitId: string,
	) {
		const globalTemplate = await this.recordTemplateRepository.findOne({
			where: {
				id: payload.templateId,
				unitId: IsNull(),
			},
		});

		if (!globalTemplate) {
			throw new BadRequestException("global_template_not_found");
		}

		if (
			!globalTemplate.sincerelyText &&
			!globalTemplate.body &&
			!globalTemplate.subject
		) {
			throw new BadRequestException(
				"global_template_must_have_either_subject_or_body_or_sincerely_text",
			);
		}

		const newTemplate = this.recordTemplateRepository.create({
			...globalTemplate,
			id: undefined,
			createdAt: undefined,
			updatedAt: undefined,
			unitId,
			key: `${globalTemplate.key}_${unitId}`,
			headerId: payload.headerId,
			footerId: payload.footerId,
		});

		return await this.recordTemplateRepository.insert(newTemplate);
	}
}
