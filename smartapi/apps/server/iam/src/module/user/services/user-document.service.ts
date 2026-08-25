import { Injectable } from "@nestjs/common";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { UserDocument } from "@/so/entities/iam/user/user-document.entity";
import { UserDocumentRepository } from "../repositories/user-document.repository";
import { EUserDocument } from "@/so/utils/enums/user.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";

@Injectable()
export class UserDocumentService extends FileCrudService<UserDocument> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly footerRepository: UserDocumentRepository,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			footerRepository,
			EMinioBucket.USER_DOCUMENT,
		);
	}

	async findAllMine(query: any, userId?: string) {
		return await this.footerRepository.findAllMine(query, userId);
	}

	async giveResponseToSubmittedDocument(
		documentId: string,
		status: EUserDocument,
		user: TCurrentUser,
	): Promise<UserDocument> {
		return await this.footerRepository.giveResponseToSubmittedDocument(
			documentId,
			status,
			user,
		);
	}

	async findAll(query: any, parentId?: string) {
		return await this.footerRepository.findAll(query, parentId);
	}

	async findAllWithPresigned(
		query: any,
		parentId?: string,
	): Promise<{
		count: number;
		items: (UserDocument & { fileInfo: any; presigned: any })[];
	}> {
		const { count, items } = await this.footerRepository.findAll(
			query,
			parentId,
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

	async findAllMineWithPresigned(
		query: any,
		user: TCurrentUser,
	): Promise<{
		count: number;
		items: (UserDocument & { fileInfo: any; presigned: any })[];
	}> {
		const { count, items } = await this.footerRepository.findAllMine(
			query,
			user.id,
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
