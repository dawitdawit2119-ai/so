import { Injectable } from "@nestjs/common";
import { Repository, EntityManager } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { ContactUs } from "@/so/entities/chronicle/cms/contact-us.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ContactUsParams } from "../dtos/contact-us.dto";

@Injectable()
export class ContactUsRepository extends TExtraCrudRepository<ContactUs> {
	constructor(
		@InjectRepository(ContactUs)
		private readonly contactUsRepository: Repository<ContactUs>,
	) {
		super(contactUsRepository, "unitId");
	}

	async findAllContactUs(
		parentId: string,
		query?: QueryParamsDto<ContactUs>,
		contactQuery?: ContactUsParams,
		manager?: EntityManager,
	): Promise<{ count: number; items: ContactUs[] }> {
		const repo = manager
			? manager.getRepository<ContactUs>(
					this.contactUsRepository.metadata.target,
				)
			: this.contactUsRepository;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const { isActive } = contactQuery || {};

		const [items, count] = await repo.findAndCount({
			where: {
				unitId: parentId,
				isActive,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
