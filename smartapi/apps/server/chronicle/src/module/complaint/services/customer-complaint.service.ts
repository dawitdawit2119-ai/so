import { Inject, Injectable } from "@nestjs/common";
import { CustomerComplaintRepository } from "../repositories/customer-complaint.repository";
import { CustomerComplaint } from "@/so/entities/chronicle/complaint/customer-complaint.entity";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { CreateCustomerComplaintDto } from "../dtos/customer-complaint.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class CustomerComplaintService extends FileCrudService<CustomerComplaint> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		private readonly customerComplaintRepository: CustomerComplaintRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			customerComplaintRepository,
			EMinioBucket.CUSTOMER_COMPLAINTS,
		);
	}

	async findByAccessNumber(accessNumber: string) {
		return await this.customerComplaintRepository.findByAccessNumber(
			accessNumber,
		);
	}

	async createCustomerComplaint(itemData: CreateCustomerComplaintDto) {
		super.validateFileInfo(itemData.fileInfo);
		let fileInfo = { fileInfo: itemData.fileInfo, presigned: null };
		if (!itemData.fileInfo.bucket) {
			fileInfo = await this.fileUploadService.getUploadPresigned(
				itemData.fileInfo,
				this.bucket,
			);
		}

		const item = await this.customerComplaintRepository.createCustomerComplaint(
			{
				...itemData,
				fileInfo: fileInfo.fileInfo,
			},
		);

		return {
			...item,
			fileInfo: fileInfo.fileInfo,
			presigned: fileInfo.presigned,
		};
	}
}
