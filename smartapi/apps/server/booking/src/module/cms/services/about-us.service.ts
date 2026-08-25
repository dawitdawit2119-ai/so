import { BadRequestException, Injectable, Inject } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { AboutUs } from "@/so/entities/cms/about-us.entity";
import { AboutUsRepository } from "../repositories/about-us.repository";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";
import { OurStoryUploadFileStatusDto } from "../dtos/about-us.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class AboutUsService extends FileCrudService<AboutUs> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly aboutUsRepository: AboutUsRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			aboutUsRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}

	async create(itemData: AboutUs) {
		super.validateFileInfo(itemData.fileInfo);
		let fileInfo = { fileInfo: itemData.fileInfo, presigned: null };
		if (!itemData.fileInfo.bucket) {
			fileInfo = await this.fileUploadService.getUploadPresigned(
				itemData.fileInfo,
				this.bucket,
			);
		}

		let ourStoryFileInfo = {
			fileInfo: itemData.ourStoryFileInfo,
			presigned: null,
		};
		if (!itemData.ourStoryFileInfo.bucket) {
			ourStoryFileInfo = await this.fileUploadService.getUploadPresigned(
				itemData.ourStoryFileInfo,
				this.bucket,
			);
		}

		const item = await this.aboutUsRepository.create({
			...itemData,
			fileInfo: fileInfo.fileInfo,
			ourStoryFileInfo: ourStoryFileInfo.fileInfo,
		});

		return {
			...item,
			fileInfo: fileInfo.fileInfo,
			presigned: fileInfo.presigned,
			ourStoryFileInfo: ourStoryFileInfo.fileInfo,
			ourStoryPresigned: ourStoryFileInfo.presigned,
		};
	}

	async update(id: string, itemData: any) {
		super.validateFileInfo(itemData.fileInfo);
		const aboutUs = await this.aboutUsRepository.findOne(id);
		if (!aboutUs) {
			throw new BadRequestException(`About Us with id ${id} not found`);
		}
		let fileInfo = { fileInfo: itemData.fileInfo, presigned: null };
		if (!itemData.fileInfo.bucket) {
			fileInfo = await this.fileUploadService.getUploadPresigned(
				itemData?.fileInfo,
				this.bucket,
			);
		}

		let ourStoryFileInfo = {
			fileInfo: itemData.ourStoryFileInfo,
			presigned: null,
		};
		if (!itemData.ourStoryFileInfo.bucket) {
			ourStoryFileInfo = await this.fileUploadService.getUploadPresigned(
				itemData.ourStoryFileInfo,
				this.bucket,
			);
		}

		await this.aboutUsRepository.update(id, {
			...itemData,
			fileInfo: fileInfo.fileInfo,
			ourStoryFileInfo: ourStoryFileInfo.fileInfo,
		});
		return {
			...itemData,
			fileInfo: fileInfo.fileInfo,
			presigned: fileInfo.presigned,
			ourStoryFileInfo: ourStoryFileInfo.fileInfo,
			ourStoryPresigned: ourStoryFileInfo.presigned,
		};
	}

	async ourStoryUploadStatus(id: string, payload: OurStoryUploadFileStatusDto) {
		return await this.aboutUsRepository.ourStoryUploadStatus({
			id: id,
			status: payload.uploadedSuccessfully ? "COMPLETED" : "FAILED",
		});
	}
}
