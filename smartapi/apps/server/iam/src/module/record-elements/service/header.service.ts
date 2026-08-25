import { Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { RecordHeader } from "@/so/entities/iam/record-element/header.entity";
import { RecordHeaderRepository } from "../repositories/header.repository";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

@Injectable()
export class RecordHeaderService extends FileCrudService<RecordHeader> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly headerRepository: RecordHeaderRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			headerRepository,
			EMinioBucket.HEADERS,
		);
	}

	async findAll(
		query: QueryParamsDto<RecordHeader>,
		parentId?: string,
		positionId?: string,
		recordTypeKey?: ERecordType,
	) {
		return await this.headerRepository.findAll(
			query,
			parentId,
			positionId,
			recordTypeKey,
		);
	}
}
