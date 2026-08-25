import { Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { Seal } from "@/so/entities/iam/record-element/seal.entity";
import { SealRepository } from "../repositories/seal.repository";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class SealService extends FileCrudService<Seal> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly sealRepository: SealRepository,
	) {
		super(fileUploadService, rmsRMQClient, sealRepository, EMinioBucket.SEALS);
	}
}
