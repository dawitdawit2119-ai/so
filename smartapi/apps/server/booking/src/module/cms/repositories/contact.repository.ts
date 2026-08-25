import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Contact } from "@/so/entities/cms/contact.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ContactRepository extends TEntityCrudRepository<Contact> {
	constructor(
		@InjectRepository(Contact)
		private readonly contactRepository: Repository<Contact>,
	) {
		super(contactRepository);
	}
}
