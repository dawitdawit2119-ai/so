import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException,
} from "@nestjs/common";
import { MinioService } from "nestjs-minio-client";
import { extname } from "node:path";
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import { getCatalogExtensionFromMime } from "../only-office/document-type-catalog";
import { EBase64Type, EMinioBucket, MinioFileOptions } from "./minio.type";
import { encodeToBase64 } from "./../../utils/base64";

function isMinioObjectMissing(error: unknown): boolean {
	if (!error || typeof error !== "object") {
		return false;
	}
	const err = error as {
		code?: string;
		message?: string;
		name?: string;
	};
	const code = String(err.code ?? "").toUpperCase();
	const message = String(err.message ?? "");
	return (
		code === "NOSUCHKEY" ||
		code === "NOTFOUND" ||
		code === "NORESOURCE" ||
		/specified key does not exist/i.test(message) ||
		/nosuchkey/i.test(message)
	);
}

function describeStorageFile(fileInfo?: MinioFileOptions | null): string {
	const path = fileInfo?.fileName?.trim();
	const original = fileInfo?.originalname?.trim();
	if (path && original && original !== path) {
		return `${original} (path: ${path})`;
	}
	return path || original || "unknown file";
}

@Injectable()
export class FileUploadService {
	private readonly logger = new Logger(FileUploadService.name);

	constructor(private readonly minioService: MinioService) {}

	async getBuffer(fileInfo: MinioFileOptions): Promise<any> {
		if (!fileInfo?.fileName) {
			throw new BadRequestException("storage_file_path_missing");
		}
		try {
			const stream = await this.minioService.client.getObject(
				process.env.MINIO_BUCKET,
				fileInfo.fileName,
			);
			const chunks: Buffer[] = [];
			for await (const chunk of stream) {
				chunks.push(chunk);
			}
			return Buffer.concat(chunks);
		} catch (error) {
			if (isMinioObjectMissing(error)) {
				this.logger.warn(
					`minio_object_missing bucket=${process.env.MINIO_BUCKET} key=${fileInfo.fileName}`,
				);
				throw new NotFoundException(
					`storage_file_not_found:${describeStorageFile(fileInfo)}`,
				);
			}
			throw error;
		}
	}

	async getBulkBuffer(fileInfos: MinioFileOptions[]): Promise<any[]> {
		const buffers = await Promise.all(
			fileInfos.map((fi) => this.getBuffer(fi)),
		);
		return buffers;
	}

	async getBulkBase64(
		fileInfos: MinioFileOptions[],
		fileType: EBase64Type,
	): Promise<any[]> {
		const base64s = await Promise.all(
			fileInfos.map((fi) => this.getBase64(fi)),
		);
		return base64s;
	}

	async getBase64(fileInfo: MinioFileOptions): Promise<any> {
		if (!fileInfo?.fileName) {
			throw new BadRequestException("storage_file_path_missing");
		}
		try {
			const stream = await this.minioService.client.getObject(
				process.env.MINIO_BUCKET,
				fileInfo.fileName,
			);
			const chunks: Buffer[] = [];

			for await (const chunk of stream) {
				chunks.push(chunk);
			}

			const buf = Buffer.concat(chunks).toString("base64");

			const httpBase64 = `data:${fileInfo.contentType};base64,${buf}`;

			return httpBase64;
		} catch (error) {
			if (isMinioObjectMissing(error)) {
				this.logger.warn(
					`minio_object_missing bucket=${process.env.MINIO_BUCKET} key=${fileInfo.fileName}`,
				);
				throw new NotFoundException(
					`storage_file_not_found:${describeStorageFile(fileInfo)}`,
				);
			}
			throw error;
		}
	}

	/** Best-effort fetch for draft preview — missing objects return null instead of failing. */
	async getBase64Optional(fileInfo: MinioFileOptions): Promise<string | null> {
		try {
			return await this.getBase64(fileInfo);
		} catch (error) {
			this.logger.warn(
				`minio_object_missing:${fileInfo.fileName}`,
				error instanceof Error ? error.message : error,
			);
			return null;
		}
	}

	async getBulkBase64Optional(
		fileInfos: MinioFileOptions[],
	): Promise<(string | null)[]> {
		return Promise.all(fileInfos.map((fi) => this.getBase64Optional(fi)));
	}

	async uploadBuffer(
		bucket: string,
		dir: string,
		buffer: Buffer,
		itemId: string,
		metaData?: { contentType?: EBase64Type },
	): Promise<MinioFileOptions> {
		if (!metaData?.contentType) {
			throw new BadRequestException("content_type_required");
		}
		const randomId = new Date().getTime().toString().replace(/:/g, "-");
		const extension = this.getExtensionFromMimeType(
			String(metaData.contentType),
		);
		const fileInfo: MinioFileOptions = {
			bucket,
			fileName: `${dir}${itemId}-${randomId}.${extension}`,
			contentType: metaData.contentType as EBase64Type,
			originalname: randomId,
			size: Buffer.byteLength(buffer),
		};
		await this.minioService.client.putObject(
			fileInfo.bucket,
			fileInfo.fileName,
			buffer,
			fileInfo.size,
		);

		return fileInfo;
	}

	async uploadBufferAfterScan(
		bucket: string,
		filePath: string,
		buffer: Buffer,
		size?: number,
	): Promise<void> {
		await this.minioService.client.putObject(bucket, filePath, buffer, size);
	}

	async getUploadPresigned(
		fileInfo: MinioFileOptions,
		bucket: EMinioBucket,
		maxSize = 500 * 1024 * 1024,
	): Promise<{ presigned: string; fileInfo: MinioFileOptions }> {
		const extension = this.getExtensionFromMimeType(fileInfo.contentType);
		const randomId = randomUUID().substring(0, 8);

		if (fileInfo.size > maxSize) {
			throw new BadRequestException("file_size_exceeded");
		}

		const filepath = `${fileInfo.fileName}-${`${randomId}.${extension}`}`;

		const expiresInSeconds = Number(process.env.EXPIRES_IN_SECONDS ?? 60 * 15);
		// const presigned = await this.minioService.client.presignedPutObject(
		// 	process.env.MINIO_BUCKET,
		// 	bucket ? `${bucket}${filepath}` : filepath,
		// 	expiresInSeconds,
		// );

		// const presigned = process.env.PUBLIC_MINIO_ENDPOINT ? this.modifyPresignedUrl(presigned) : presigned;

		const file = {
			bucket: bucket,
			fileName: `${bucket ? bucket : ""}${filepath}`,
			bucketName: fileInfo.bucket,
			contentType: fileInfo.contentType,
			originalname: fileInfo.originalname,
			size: fileInfo.size,
		};

		let baseUrl = process.env.BASE_FILE_SCANNER_URL;
		if (!baseUrl?.endsWith("/api") && !baseUrl?.endsWith("/api/")) {
			baseUrl = `${baseUrl}/api`;
		}
		const base64 = encodeToBase64(file).replace(/\//g, "_");
		const param = encodeURIComponent(base64);

		const presigned = `${baseUrl}/upload/scan/${param}`;
		return {
			fileInfo: file,
			presigned,
		};
		// return { fileInfo: file, presigned: presigned };
	}

	async getDownloadPresigned(
		fileInfo: MinioFileOptions,
	): Promise<{ presigned: string; fileInfo: MinioFileOptions }> {
		const expiresInSeconds = Number(process.env.EXPIRES_IN_SECONDS ?? 60 * 15);
		const presigned = await this.minioService.client.presignedGetObject(
			process.env.MINIO_BUCKET,
			fileInfo.fileName,
			expiresInSeconds,
			{
				"response-content-disposition": "inline",
				"response-content-type":
					fileInfo.contentType ?? "application/octet-stream",
			},
		);

		// const presigned = process.env.PUBLIC_MINIO_ENDPOINT ? this.modifyPresignedUrl(presigned) : presigned;

		return { presigned: presigned, fileInfo };
	}

	async uploadTemplateToMinio(
		objectKey: string,
		buffer: any,
		file: { name: string; mime: string },
	) {
		await this.minioService.client.putObject(
			process.env.MINIO_BUCKET,
			objectKey,
			buffer,
			buffer.length,
			{ "Content-Type": file.mime },
		);
	}

	async duplicateFile(fileInfo: MinioFileOptions): Promise<MinioFileOptions> {
		if (!fileInfo.fileName) {
			throw new BadRequestException("file_name_required");
		}

		const buffer = await this.getBuffer(fileInfo);
		const detectedType = await fileTypeFromBuffer(buffer);
		const currentExt = extname(fileInfo.fileName);
		const detectedExt = detectedType?.ext ? `.${detectedType.ext}` : "";
		const extension =
			detectedExt ||
			currentExt ||
			`.${this.getExtensionFromMimeType(fileInfo.contentType)}`;
		const baseName = fileInfo.fileName.slice(
			0,
			fileInfo.fileName.length - currentExt.length,
		);
		const newFileName = `${baseName}-${randomUUID().substring(0, 8)}${extension}`;

		await this.minioService.client.putObject(
			process.env.MINIO_BUCKET,
			newFileName,
			buffer,
			buffer.length,
			{ "Content-Type": fileInfo.contentType ?? "application/octet-stream" },
		);

		return {
			bucket: fileInfo.bucket,
			fileName: newFileName,
			contentType: fileInfo.contentType,
			originalname: fileInfo.originalname,
			size: Buffer.byteLength(buffer),
		};
	}
	async checkFileStat(bucket: EMinioBucket, objectKey: string): Promise<any> {
		return await this.minioService.client.statObject(
			process.env.MINIO_BUCKET,
			`${bucket}${objectKey}`,
		);
	}

	private getExtensionFromMimeType(contentType: string): string {
		const catalogExtension = getCatalogExtensionFromMime(contentType);
		if (catalogExtension) {
			return catalogExtension;
		}

		const mimeToExtension: Record<string, string> = {
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document":
				"docx",
			"application/vnd.openxmlformats-officedocument.presentationml.presentation":
				"pptx",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
				"xlsx",
			"application/msword": "doc",
			"application/vnd.ms-powerpoint": "ppt",
			"application/vnd.ms-excel": "xls",
			"image/png": "png",
			"image/jpg": "jpg",
			"image/jpeg": "jpeg",
			"application/pdf": "pdf",
			"application/zip": "zip",
			"application/vnd.rar": "rar",
			"application/x-rar-compressed": "rar",
			"application/x-rar": "rar",
			"audio/mpeg": "mp3",
			"video/mp4": "mp4",
		};

		const normalizedContentType = contentType
			.toLowerCase()
			.split(";")[0]
			.trim();
		const fileExtension =
			mimeToExtension[normalizedContentType] ??
			normalizedContentType.split("/")[1];
		return fileExtension;
	}

	private modifyPresignedUrl(presigned: string): string {
		try {
			// const minioEndpoint = new URL(process.env.MINIO_ENDPOINT ?? "http://192.168.1.100:9000");     // e.g. http://192.168.1.100:9000
			const publicEndpoint = new URL(
				process.env.PUBLIC_MINIO_ENDPOINT ??
					"http://minio-dev.license.aafda.gov.et/",
			); // e.g. https://files.example.com

			const presignedUrl = new URL(presigned);

			// Replace the host and protocol
			presignedUrl.hostname = publicEndpoint.hostname;
			presignedUrl.protocol = publicEndpoint.protocol;

			// Optionally also replace the port if needed
			presignedUrl.port = publicEndpoint.port; // or "" to remove

			const finalUrl = presignedUrl.toString();
			return finalUrl;
		} catch (error) {
			return presigned; // If any error occurs, return the original presigned URL
		}
	}

	async getFileUploadKey(options: MinioFileOptions, bucket: EMinioBucket) {
		const fileInfo = await this.getUploadPresigned(options, bucket);
		return fileInfo;
	}

	async getMultipleFileUploadKey(
		options: MinioFileOptions[],
		bucket: EMinioBucket,
	) {
		return await Promise.all(
			options.map((option) => this.getFileUploadKey(option, bucket)),
		);
	}

	async uploadFromStream(fileName: string, stream: any): Promise<void> {
		await this.minioService.client.putObject(
			process.env.MINIO_BUCKET,
			fileName,
			stream,
		);
	}
}
