import { DocumentTemplate } from "@/so/entities/dms/document/document-template.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { UploadFileStatusDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import {
	BadRequestException,
	Inject,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DmsErrors } from "src/util/dms-errors";
import { FilterDocumentTemplateDto } from "../dtos/document-template.dto";
import { CreateDocumentDto } from "../dtos/document.dto";
import { DocumentTemplateRepository } from "../repositories/document-template.repository";
import { DocumentService } from "./document.service";

@Injectable()
export class DocumentTemplateService extends TEntityCrudService<DocumentTemplate> {
	constructor(
		private readonly documentTemplateRepository: DocumentTemplateRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly documentService: DocumentService,
		private readonly fileUploadService: FileUploadService,
	) {
		super(documentTemplateRepository, rmsRMQClient);
	}

	async makeTemplateFromDocument(documentId: string, user: TCurrentUser) {
		const document =
			await this.documentTemplateRepository.getDocumentsLatestVersion(
				documentId,
			);
		if (!document) {
			throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
		}

		const fileInfo = document.versions?.[0]?.fileInfo;
		if (!fileInfo) {
			throw new BadRequestException(DmsErrors.DOCUMENT_HAS_NO_FILE);
		}

		const template = await this.documentTemplateRepository.createFromDocument({
			documentId: documentId,
			name: document.name,
			fileInfo,
			documentType: document.documentType,
			requestFormType: document.requestFormType ?? null,
			createdById: user.employee.position?.employeePositionId,
		});
		return template;
	}

	async findAll(
		query: QueryParamsDto<DocumentTemplate> & FilterDocumentTemplateDto,
		user?: TCurrentUser,
	) {
		const { skip, take, order, ...filters } =
			query as QueryParamsDto<DocumentTemplate> & FilterDocumentTemplateDto;

		return await this.documentTemplateRepository.findAllWithFilter(
			{ skip, take, order },
			filters,
		);
	}

	async findAllActive(
		query: QueryParamsDto<DocumentTemplate> & FilterDocumentTemplateDto,
		user?: TCurrentUser,
	) {
		const { skip, take, order, ...filters } =
			query as QueryParamsDto<DocumentTemplate> & FilterDocumentTemplateDto;

		return await this.documentTemplateRepository.findAllWithFilter(
			{ skip, take, order },
			filters,
			true,
		);
	}

	async create(itemData: CreateDocumentDto, user: TCurrentUser) {
		if (!itemData.fileInfo) {
			throw new BadRequestException(DmsErrors.FILE_INFO_REQUIRED);
		}

		const resp = await this.documentService.create(
			{
				...itemData,
				isTemplate: true,
			},
			user,
		);

		let fileInfo = { fileInfo: itemData.fileInfo, presigned: null };
		if (!itemData.fileInfo.bucket) {
			fileInfo = await this.fileUploadService.getUploadPresigned(
				itemData.fileInfo,
				EMinioBucket.DMS_CUSTOM_TEMPLATES,
			);
		}

		const template = await this.documentTemplateRepository.create({
			documentId: resp.id,
			name: itemData.name,
			fileInfo: fileInfo.fileInfo,
			documentType: itemData.documentType,
			requestFormType: itemData.requestFormType ?? null,
			createdById: user.employee.position?.employeePositionId,
		});

		return {
			...template,
			presigned: fileInfo.presigned,
		};
	}

	async uploadStatus(id: string, payload: UploadFileStatusDto) {
		return await this.documentTemplateRepository.uploadStatus({
			id,
			status: payload.uploadedSuccessfully ? "COMPLETED" : "FAILED",
		});
	}

	async changeStatus(id: string, isCurrent: boolean) {
		return await this.documentTemplateRepository.changeStatus(id, isCurrent);
	}
}
