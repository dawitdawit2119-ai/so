import { Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { RecordFooterRepository } from "../repositories/footer.repository";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

@Injectable()
export class RecordFooterService extends FileCrudService<RecordFooter> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly footerRepository: RecordFooterRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			footerRepository,
			EMinioBucket.FOOTERS,
		);
	}

	async findAll(
		query: QueryParamsDto<RecordFooter>,
		parentId: string,
		positionId?: string,
		recordTypeKey?: ERecordType,
	) {
		return await this.footerRepository.findAll(
			query,
			parentId,
			positionId,
			recordTypeKey,
		);
	}
}
