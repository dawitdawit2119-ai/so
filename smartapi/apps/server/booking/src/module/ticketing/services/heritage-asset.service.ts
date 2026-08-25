import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { HeritageAssetRepository } from "../repositories/heritage-asset.repository";
import { HeritageAsset } from "@/so/entities/ticketing/heritage-asset.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";

@Injectable()
export class HeritageAssetService extends FileCrudService<HeritageAsset> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly heritageAssetRepository: HeritageAssetRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			heritageAssetRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
