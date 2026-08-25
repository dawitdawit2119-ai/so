import { Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";
import { EmployeeStampRepository } from "../repositories/stamp.repository";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class EmployeeStampService extends FileCrudService<EmployeeStamp> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly employeeStampRepository: EmployeeStampRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			employeeStampRepository,
			EMinioBucket.STAMPS,
		);
	}

	async fineEmployeeStamps(
		query: QueryParamsDto<EmployeeStamp>,
		user: TCurrentUser,
	) {
		const { count, items } =
			await this.employeeStampRepository.findAllByEmployeePositionId(
				query,
				user.employee.position?.isDelegate
					? user.employee.position?.delegatorId
					: user.employee.position?.employeePositionId,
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
