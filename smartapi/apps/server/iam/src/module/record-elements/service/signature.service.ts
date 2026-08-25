import { Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { EmployeeSignatureRepository } from "../repositories/signature.repository";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class EmployeeSignatureService extends FileCrudService<EmployeeSignature> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly employeeSignatureRepository: EmployeeSignatureRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			employeeSignatureRepository,
			EMinioBucket.SIGNATURES,
		);
	}

	async fineEmployeeSignatures(
		query: QueryParamsDto<EmployeeSignature>,
		user: TCurrentUser,
	) {
		const { count, items } =
			await this.employeeSignatureRepository.findAllByEmployeeId(
				query,
				user.employee.id,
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
