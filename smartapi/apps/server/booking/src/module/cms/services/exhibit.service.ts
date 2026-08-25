import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Exhibit } from "@/so/entities/cms/exhibit.entity";
import { ExhibitRepository } from "../repositories/exhibit.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ExhibitService extends FileCrudService<Exhibit> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly exhibitRepository: ExhibitRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			exhibitRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
