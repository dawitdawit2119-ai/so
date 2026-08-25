import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Injectable } from "@nestjs/common";
import { ProjectRepository } from "../repositories/project.repository";
import { Project } from "@/so/entities/iam/organization-structure/project.entity";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
@Injectable()
export class ProjectService extends TExtraCrudService<Project> {
	constructor(
		private readonly departmentRepository: ProjectRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(departmentRepository, rmsRMQClient);
	}
}
