import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { MimeType } from "@/so/entities/shared/mime-type.entity";
import { MimeTypeRepository } from "../repositories/mime-type.repository";

@Injectable()
export class MimeTypeService extends TExtraCrudService<MimeType> {
	constructor(
		private readonly mimeTypeRepository: MimeTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(mimeTypeRepository, rmsRMQClient);
	}
}
