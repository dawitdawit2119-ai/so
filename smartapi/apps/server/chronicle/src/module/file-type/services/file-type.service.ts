import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { FileType } from "@/so/entities/shared/file-type.entity";
import { FileTypeRepository } from "../repositories/file-type.repository";

@Injectable()
export class FileTypeService extends TEntityCrudService<FileType> {
	constructor(
		private readonly fileTypeRepository: FileTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(fileTypeRepository, rmsRMQClient);
	}
}
