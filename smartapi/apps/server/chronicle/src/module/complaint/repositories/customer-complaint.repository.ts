import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomerComplaint } from "@/so/entities/chronicle/complaint/customer-complaint.entity";
import { generateRandomString } from "@/so/utils/random";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { CreateCustomerComplaintDto } from "../dtos/customer-complaint.dto";

@Injectable()
export class CustomerComplaintRepository extends FileCrudRepository<CustomerComplaint> {
	constructor(
		@InjectRepository(CustomerComplaint)
		private readonly customerComplaintRepository: Repository<CustomerComplaint>,
	) {
		super(customerComplaintRepository);
	}

	async createCustomerComplaint(itemData: CreateCustomerComplaintDto) {
		const accessNumber = generateRandomString(8).toUpperCase();
		const items = this.customerComplaintRepository.create({
			...itemData,
			accessNumber,
		});
		await this.customerComplaintRepository.insert(items);
		return items;
	}

	async findByAccessNumber(accessNumber: string) {
		return await this.customerComplaintRepository.findOne({
			where: {
				accessNumber,
			},
		});
	}
}
