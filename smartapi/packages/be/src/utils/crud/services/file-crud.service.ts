import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { FileUploadService } from "../../../modules/minio/minio.service";
import { FileCrudRepository } from "../repositories/file-upload.repository";
import { UploadFileStatusDto } from "../dtos/param.dto";
import {
	EMinioBucket,
	MinioFileOptions,
	PRESIGNED_CALLBACK_SEPARATOR,
	validContentTypes,
} from "../../../modules/minio/minio.type";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { ERmqInjectionToken, ERmqPattern } from "../../enums/queue.enum";
import { CreateAuditCommand } from "../dtos/audit.dto";
import { TCurrentUser } from "../../../modules/auth/types/current-user.type";

@Injectable()
export class FileCrudService<
	T extends { id?: string; fileInfo?: MinioFileOptions },
> {
	private readonly fileInfoKey: string;

	constructor(
		protected readonly fileUploadService: FileUploadService,
		// Unused since activity audit moved to the interceptor. Kept because
		// subclasses pass it to super(); dropping it is a separate refactor.
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		protected readonly rmsRMQClient: ClientProxy,
		private readonly fileRepository: FileCrudRepository<T>,
		public readonly bucket: EMinioBucket,
		private readonly fileInfo?: string,
	) {
		this.fileInfoKey = fileInfo ?? "fileInfo";
	}

	async getFileUploadKey(options: MinioFileOptions) {
		return await this.fileUploadService.getFileUploadKey(options, this.bucket);
	}

	async getMultipleFileUploadKey(options: MinioFileOptions[]) {
		return await this.fileUploadService.getMultipleFileUploadKey(
			options,
			this.bucket,
		);
	}

	async create(itemData: any, user: TCurrentUser, callbackBaseUrl?: string) {
		this.validateFileInfo(itemData.fileInfo);
		let fileInfo;
		let presigned;
		if (!itemData.fileInfo.bucket) {
			const uploaded = await this.fileUploadService.getUploadPresigned(
				itemData.fileInfo,
				this.bucket,
			);
			fileInfo = uploaded.fileInfo;
			presigned = uploaded.presigned;
		} else {
			fileInfo = itemData.fileInfo;
			itemData.uploadedSuccessfully = true;
			itemData.isCurrent = true;
		}

		const item = await this.fileRepository.create({
			...itemData,
			fileInfo: fileInfo,
		});

		const callbackUrl = this.buildUploadStatusCallbackUrl(
			callbackBaseUrl,
			item.id,
		);

		return {
			...item,
			fileInfo,
			presigned: presigned
				? this.appendCallbackToPresigned(presigned, callbackUrl)
				: undefined,
		};
	}

	async findAll(query: any, parentId?: string) {
		return await this.fileRepository.findAll(query, parentId);
	}

	async findAllWithPresigned(
		query: any,
		parentId?: string,
	): Promise<{
		count: number;
		items: (T & { fileInfo: any; presigned: any })[];
	}> {
		const { count, items } = await this.fileRepository.findAll(query, parentId);

		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const fileInfo = item[this.fileInfoKey];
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

	async findOne(id: string) {
		const file: any = await this.fileRepository.findOne(id);
		if (!file) {
			return { file: null, fileInfo: null };
		}

		if (!file.uploadedSuccessfully) {
			throw new BadRequestException(
				`File with id ${id} has not been yet uploaded successfully`,
			);
		}
		const minioFileOptions = (file as any).fileInfo;
		const { fileInfo, presigned } =
			await this.fileUploadService.getDownloadPresigned(minioFileOptions);

		return { ...file, fileInfo, presigned };
	}

	async update(
		id: string,
		itemData: any,
		user: TCurrentUser,
		callbackBaseUrl?: string,
	) {
		this.validateFileInfo(itemData.fileInfo);

		const file = (await this.fileRepository.findOne(id)) as T;
		if (!file) {
			throw new BadRequestException(`File with id ${id} not found`);
		}
		let minioResponse: { presigned: string; fileInfo: MinioFileOptions };
		if (itemData.fileInfo && !itemData.fileInfo.bucket) {
			minioResponse = await this.fileUploadService.getUploadPresigned(
				itemData?.fileInfo,
				this.bucket,
			);
			itemData.uploadedSuccessfully = false;
			const callbackUrl = this.buildUploadStatusCallbackUrl(
				callbackBaseUrl,
				id,
			);
			minioResponse = {
				...minioResponse,
				presigned: this.appendCallbackToPresigned(
					minioResponse.presigned,
					callbackUrl,
				),
			};
		}
		await this.fileRepository.update(id, {
			...itemData,
			fileInfo: minioResponse?.fileInfo ?? file.fileInfo,
		});
		return { ...itemData, ...minioResponse };
	}

	async changeStatus(id: string, isCurrent: boolean) {
		await this.fileRepository.changeStatus(id, isCurrent);
	}

	async delete(id: string, user: TCurrentUser) {
		await this.fileRepository.delete(id);
	}

	async uploadStatus(itemId: string, uploadedSuccessfully: boolean) {
		return await this.fileRepository.uploadStatus({
			id: itemId,
			status: uploadedSuccessfully ? "COMPLETED" : "FAILED",
		});
	}

	/**
	 * Legacy: emits to queue `auditing_queue`, which currently has no consumer.
	 * Superseded by @ActivityAudit + the mezgeb interceptor.
	 */
	protected emitAuditEntries(auditItems: CreateAuditCommand[]) {
		for (const auditItem of auditItems) {
			this.rmsRMQClient.emit(ERmqPattern.SAVE_AUDIT, auditItem);
		}
	}

	validateFileInfo(fileInfo: MinioFileOptions) {
		if (!fileInfo || !fileInfo.contentType) {
			throw new BadRequestException("invalid_file_info_provided");
		}

		if (
			fileInfo.contentType &&
			!validContentTypes.includes(fileInfo.contentType)
		) {
			throw new BadRequestException("invalid_or_unsafe_content_type");
		}
	}

	private buildUploadStatusCallbackUrl(
		callbackBaseUrl: string | undefined,
		itemId: string | undefined,
	): string | undefined {
		if (!callbackBaseUrl || !itemId) {
			return undefined;
		}

		return `${callbackBaseUrl.replace(/\/$/, "")}/${itemId}/upload-status`;
	}

	private appendCallbackToPresigned(
		presigned: string | undefined,
		callbackUrl: string | undefined,
	): string | undefined {
		if (!presigned || !callbackUrl) {
			return presigned;
		}

		return `${presigned}${PRESIGNED_CALLBACK_SEPARATOR}${encodeURIComponent(callbackUrl)}`;
	}
}
