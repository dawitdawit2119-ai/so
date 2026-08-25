import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ContactUs } from "@/so/entities/chronicle/cms/contact-us.entity";
import { ContactUsRepository } from "../repositories/contact-us.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ContactUsParams } from "../dtos/contact-us.dto";

@Injectable()
export class ContactUsService extends TExtraCrudService<ContactUs> {
	constructor(
		private readonly contactUsRepository: ContactUsRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(contactUsRepository, rmsRMQClient);
	}

	async findAllContactUs(
		parentId: string,
		query: QueryParamsDto<ContactUs>,
		contactUsParams: ContactUsParams,
	) {
		return await this.contactUsRepository.findAllContactUs(
			parentId,
			query,
			contactUsParams,
		);
	}
}
