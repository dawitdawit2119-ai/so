import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Link } from "@/so/entities/chronicle/cms/link.entity";
import { LinkRepository } from "../repositories/link.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { LinkParams } from "../dtos/link.dto";

@Injectable()
export class LinkService extends TExtraCrudService<Link> {
	constructor(
		private readonly linkRepository: LinkRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(linkRepository, rmsRMQClient);
	}

	async findAllLink(
		parentId: string,
		query: QueryParamsDto<Link>,
		linkParams: LinkParams,
	) {
		return await this.linkRepository.findAllLink(parentId, query, linkParams);
	}
}
