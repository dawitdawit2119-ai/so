import { DocumentTemplate } from "@/so/entities/dms/document/document-template.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { BadRequestException, Injectable } from "@nestjs/common";
import { DmsErrors } from "src/util/dms-errors";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, type FindOptionsSelect, Repository } from "typeorm";
import {
	normalizeSortField,
	resolveSortDirection,
} from "src/util/dms-query.util";
import { FilterDocumentTemplateDto } from "../dtos/document-template.dto";

@Injectable()
export class DocumentTemplateRepository extends TEntityCrudRepository<DocumentTemplate> {
	constructor(
		@InjectRepository(DocumentTemplate)
		private readonly documentTemplateRepository: Repository<DocumentTemplate>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(documentTemplateRepository);
	}

	async getDocumentsLatestVersion(documentId: string) {
		const document = await this.dataSource
			.getRepository(Document)
			.createQueryBuilder("document")
			.leftJoinAndSelect("document.versions", "version")
			.where("document.id = :documentId", { documentId })
			.andWhere("version.isLatest = true")
			.getOne();
		return document;
	}

	async createFromDocument(data: {
		documentId: string;
		name: LocaleValidationDto;
		fileInfo: MinioFileOptions;
		documentType: EDocumentType;
		requestFormType?: string | null;
		createdById: string;
	}) {
		const template = this.documentTemplateRepository.create({
			documentId: data.documentId,
			name: data.name,
			fileInfo: data.fileInfo,
			documentType: data.documentType,
			requestFormType: data.requestFormType ?? null,
			createdById: data.createdById,
			isCurrent: true,
			uploadedSuccessfully: true,
		});
		return await this.documentTemplateRepository.save(template);
	}

	async findAllWithFilter(
		query: QueryParamsDto<DocumentTemplate>,
		filterDto?: FilterDocumentTemplateDto,
		currentOnly?: boolean,
	) {
		const queryBuilder = this.documentTemplateRepository
			.createQueryBuilder("template")
			.leftJoinAndSelect("template.document", "document");

		if (currentOnly !== undefined) {
			queryBuilder.andWhere("template.isCurrent = :isCurrent", {
				isCurrent: currentOnly,
			});
		}

		if (filterDto?.documentType) {
			queryBuilder.andWhere("template.documentType = :documentType", {
				documentType: filterDto.documentType,
			});
		}

		if (filterDto?.requestFormType) {
			queryBuilder.andWhere("template.requestFormType = :requestFormType", {
				requestFormType: filterDto.requestFormType,
			});
		}

		if (filterDto?.name) {
			queryBuilder.andWhere(
				"(template.name ->> 'en' ILIKE :name OR template.name ->> 'am' ILIKE :name)",
				{
					name: `%${filterDto.name}%`,
				},
			);
		}

		if (query?.order) {
			for (const [key, value] of Object.entries(query.order)) {
				queryBuilder.addOrderBy(
					`template.${normalizeSortField(key)}`,
					resolveSortDirection(value),
				);
			}
		}

		if (query?.skip !== undefined) {
			queryBuilder.skip(query.skip);
		}

		if (query?.take !== undefined) {
			queryBuilder.take(query.take);
		}

		const [items, count] = await queryBuilder.getManyAndCount();
		return { items, count };
	}

	async uploadStatus(payload: {
		id: string;
		status: "COMPLETED" | "FAILED";
	}) {
		const template = await this.documentTemplateRepository.findOne({
			where: {
				id: payload.id,
			},
			select: {
				id: true,
				uploadedSuccessfully: true,
			} as FindOptionsSelect<DocumentTemplate>,
		});

		if (!template) {
			throw new BadRequestException(DmsErrors.TEMPLATE_NOT_FOUND);
		}

		if (template.uploadedSuccessfully) {
			throw new BadRequestException(DmsErrors.TEMPLATE_ALREADY_UPLOADED);
		}

		if (payload.status === "COMPLETED") {
			await this.documentTemplateRepository.manager.transaction(
				async (manager) => {
					await manager.update(DocumentTemplate, payload.id, {
						uploadedSuccessfully: true,
						isCurrent: true,
					});
				},
			);
		} else {
			await this.documentTemplateRepository.delete(payload.id);
		}
	}

	async changeStatus(id: string, isCurrent: boolean) {
		const templateExists = await this.documentTemplateRepository.existsBy({
			id,
			isCurrent: !isCurrent,
		});

		if (!templateExists) {
			throw new BadRequestException(DmsErrors.TEMPLATE_NOT_FOUND);
		}

		await this.documentTemplateRepository.update(id, {
			isCurrent,
		});
	}
}
