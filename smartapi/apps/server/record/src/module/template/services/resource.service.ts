import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ResourceRepository } from "../repositories/resource.repository";
import { Resource } from "@/so/entities/record/template/resource.entity";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";

@Injectable()
export class ResourceService extends FileCrudService<Resource> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly resourceRepository: ResourceRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			resourceRepository,
			EMinioBucket.RESOURCES,
		);
	}
}
