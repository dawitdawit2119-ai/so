import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Injectable } from "@nestjs/common";
import { DocumentaryRequirement } from "@/so/entities/iam/user/documentary-requirement.entity";
import { DocumentaryRequirementRepository } from "../repositories/documentary-requirement.repository";
import { EUserDocumentType } from "@/so/utils/enums/user.enum";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class DocumentaryRequirementService extends TEntityCrudService<DocumentaryRequirement> {
	constructor(
		private readonly roleRepository: DocumentaryRequirementRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(roleRepository, rmsRMQClient);
	}

	async findByType(
		type: EUserDocumentType,
		query: QueryParamsDto<DocumentaryRequirement>,
	): Promise<DocumentaryRequirement | null> {
		return await this.roleRepository.findByType(type, query);
	}
}
