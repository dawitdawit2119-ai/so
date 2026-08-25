import { Inject, Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Testimonial } from "@/so/entities/cms/testimonial.entity";
import { TestimonialRepository } from "../repositories/testimonial.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TestimonialService extends FileCrudService<Testimonial> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly testimonialRepository: TestimonialRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			testimonialRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}
}
