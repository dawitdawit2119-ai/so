import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Staff } from "@/so/entities/chronicle/cms/staff.entity";
import { StaffRepository } from "../repositories/staff.repository";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { StaffParams } from "../dtos/staff.dto";

@Injectable()
export class StaffService extends FileCrudService<Staff> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly staffRepository: StaffRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			staffRepository,
			EMinioBucket.CMS_FILES,
		);
	}

	async findAllStaffWithPresigned(
		query: QueryParamsDto<Staff>,
		staffParams: StaffParams,
		parentId?: string,
	): Promise<{
		count: number;
		items: (Staff & { fileInfo: MinioFileOptions; presigned: string })[];
	}> {
		const { count, items } = await this.staffRepository.findAllStaff(
			parentId,
			query,
			staffParams,
		);

		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const fileInfo = item.fileInfo;
				if (!fileInfo) {
					return null;
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(fileInfo);
				return { ...item, fileInfo: info, presigned };
			}),
		);
		return { count, items: itemsWithPresigned.filter(Boolean) };
	}
}
