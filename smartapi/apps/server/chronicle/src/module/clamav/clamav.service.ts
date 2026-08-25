import {
	BadRequestException,
	HttpException,
	Injectable,
	Logger,
	OnModuleInit,
} from "@nestjs/common";
const ClamScan = require("clamscan");
import axios, { HttpStatusCode } from "axios";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	EMinioBucket,
	mapEnumToMime,
	MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import {
	CATALOG_UPLOAD_MIME_TYPES,
	getCatalogDocumentTypeFromExtension,
	getCatalogDocumentTypeFromMime,
	getCatalogExtensionFromMime,
	normalizeCatalogMimeType,
} from "@/so/modules/only-office/document-type-catalog";
import { decodeFromBase64 } from "@/so/utils/base64";
import { fileTypeFromBuffer } from "file-type";
import { clamavConfig } from "./clamav.config";

@Injectable()
export class ClamavService implements OnModuleInit {
	private clamscan: typeof ClamScan;
	private readonly logger = new Logger(ClamavService.name);

	constructor(private readonly fileUploadService: FileUploadService) {}
	async onModuleInit() {
		if (!clamavConfig.scanEnabled) {
			this.logger.warn(
				"ClamAV scanning is disabled (CLAMAV_SCAN_ENABLED!=true); uploads skip virus scan",
			);
			return;
		}

		try {
			const clamscan = new ClamScan();
			this.clamscan = await clamscan.init(clamavConfig.clamscan);

			this.logger.log("ClamAV initialized successfully");

			const version = await this.clamscan.getVersion();
			this.logger.log(`ClamAV Version: ${version}`);
		} catch (error) {
			this.logger.error(`Failed to initialize ClamAV: ${error.message}`);
			throw error;
		}
	}

	async validateBufferContentType(buffer: Buffer, options: MinioFileOptions) {
		const detected = await fileTypeFromBuffer(buffer);
		const declaredMime = normalizeCatalogMimeType(
			mapEnumToMime(options.contentType) ?? options.contentType,
		);
		const declaredExtension = this.getDeclaredExtension(options, declaredMime);

		if (!detected) {
			if (
				this.isAllowedLegacyOfficeBuffer(buffer, declaredMime) ||
				(CATALOG_UPLOAD_MIME_TYPES.has(declaredMime) &&
					Boolean(declaredExtension))
			) {
				return true;
			}

			throw new BadRequestException(
				"Unable to detect real file type from buffer",
			);
		}

		const detectedMime = normalizeCatalogMimeType(detected.mime);
		const detectedExtension = detected.ext?.toLowerCase();

		if (
			detectedMime !== declaredMime &&
			!this.isAllowedOfficeContainerMime(detectedMime, declaredMime)
		) {
			const detectedDocumentType =
				getCatalogDocumentTypeFromMime(detectedMime) ??
				(detectedExtension
					? getCatalogDocumentTypeFromExtension(detectedExtension)
					: undefined);
			const declaredDocumentType =
				getCatalogDocumentTypeFromMime(declaredMime) ??
				(declaredExtension
					? getCatalogDocumentTypeFromExtension(declaredExtension)
					: undefined);

			const sameExtension =
				declaredExtension && detectedExtension === declaredExtension;
			const sameDocumentType =
				declaredDocumentType && detectedDocumentType === declaredDocumentType;
			const declaredCatalogExtension =
				getCatalogExtensionFromMime(declaredMime);
			const detectedCatalogExtension =
				getCatalogExtensionFromMime(detectedMime);
			const sameCatalogExtension =
				declaredCatalogExtension &&
				detectedCatalogExtension &&
				declaredCatalogExtension === detectedCatalogExtension;

			if (!sameExtension && !sameDocumentType && !sameCatalogExtension) {
				throw new BadRequestException(
					`MIME mismatch. Declared: ${declaredMime}, Real: ${detectedMime}`,
				);
			}
		}

		if (!CATALOG_UPLOAD_MIME_TYPES.has(declaredMime)) {
			throw new BadRequestException(
				`Unsupported MIME type after scan: ${declaredMime}`,
			);
		}

		return true;
	}

	private isAllowedOfficeContainerMime(
		detectedMime: string,
		declaredMime: string,
	): boolean {
		const officeContainerMimeTypes = new Set([
			"application/x-cfb",
			"application/x-ole-storage",
		]);

		return (
			officeContainerMimeTypes.has(detectedMime) &&
			this.isLegacyOfficeMimeType(declaredMime)
		);
	}

	private isAllowedLegacyOfficeBuffer(
		buffer: Buffer,
		declaredMime: string,
	): boolean {
		const oleCompoundFileSignature = Buffer.from([
			0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
		]);

		return (
			this.isLegacyOfficeMimeType(declaredMime) &&
			buffer
				.subarray(0, oleCompoundFileSignature.length)
				.equals(oleCompoundFileSignature)
		);
	}

	private isLegacyOfficeMimeType(mimeType: string): boolean {
		const legacyOfficeMimeTypes = new Set([
			"application/msword",
			"application/vnd.ms-excel",
			"application/vnd.ms-powerpoint",
		]);

		return legacyOfficeMimeTypes.has(mimeType);
	}

	private getDeclaredExtension(
		options: MinioFileOptions,
		declaredMime: string,
	): string | undefined {
		const originalExtension = options.originalname
			?.split(".")
			.pop()
			?.toLowerCase();
		if (
			originalExtension &&
			getCatalogDocumentTypeFromExtension(originalExtension)
		) {
			return originalExtension;
		}

		return getCatalogExtensionFromMime(declaredMime);
	}

	async processAvatarUpload(
		file: any,
		filePath: string,
		callbackUrl?: string,
		req?: { headers?: unknown },
	) {
		const token = this.extractBearerToken(req);
		try {
			const base64 = decodeURIComponent(filePath).replace(/_/g, "/");
			const fileInfo: MinioFileOptions = decodeFromBase64(base64);

			if (clamavConfig.scanEnabled) {
				const scanResult = await this.scanBuffer(file);

				if (scanResult.isInfected) {
					this.logger.warn(
						`Malicious file detected: ${fileInfo.originalname}. Viruses: ${scanResult.viruses.join(", ")}`,
					);

					throw new HttpException(
						"file_scanned_infected",
						HttpStatusCode.UnprocessableEntity,
					);
				}
			} else {
				this.logger.debug(
					`Skipping ClamAV scan for ${fileInfo.originalname ?? fileInfo.fileName}`,
				);
			}

			const isValid = await this.validateBufferContentType(file, fileInfo);

			if (!isValid) {
				throw new HttpException(
					"file_type_validation_failed",
					HttpStatusCode.UnprocessableEntity,
				);
			}

			await this.fileUploadService.uploadBufferAfterScan(
				process.env.MINIO_BUCKET,
				fileInfo.fileName,
				file,
				fileInfo.size,
			);

			await this.notifyUploadFailure(
				callbackUrl,
				{
					uploadedSuccessfully: true,
				},
				token,
			);

			return {
				success: true,
				fileInfo,
				timestamp: new Date().toISOString(),
			};
		} catch (error) {
			await this.notifyUploadFailure(
				callbackUrl,
				{
					uploadedSuccessfully: false,
				},
				token,
			);
			this.logger.error("error_processing_file_upload", error);
			throw error;
		}
	}

	async notifyUploadFailure(
		callbackUrl?: string,
		payload: Record<string, unknown> = {},
		authorizationToken?: string,
	): Promise<void> {
		if (!callbackUrl) {
			return;
		}

		const headers: Record<string, string> = {
			"Content-Type": "application/json",
		};

		if (authorizationToken) {
			headers.Authorization = authorizationToken;
		}

		try {
			await axios.patch(callbackUrl, payload, {
				headers,
				timeout: 10000,
			});
		} catch (patchError) {
			try {
				await axios.post(callbackUrl, payload, {
					headers,
					timeout: 10000,
				});
			} catch (postError) {
				this.logger.warn(
					`failed_to_notify_upload_failure_callback: ${callbackUrl}`,
				);
				throw new HttpException(
					"failed_to_notify_upload_failure_callback",
					HttpStatusCode.InternalServerError,
				);
			}
		}
	}

	private extractBearerToken(req?: { headers?: unknown }): string | undefined {
		const headers = req?.headers;

		if (!headers) {
			return undefined;
		}

		if (
			typeof headers === "object" &&
			headers !== null &&
			"get" in headers &&
			typeof (headers as { get?: unknown }).get === "function"
		) {
			const value = (headers as { get: (name: string) => string | null }).get(
				"authorization",
			);
			return value ?? undefined;
		}

		const rawAuthorization = (
			headers as Record<string, string | string[] | undefined>
		).authorization;

		if (!rawAuthorization) {
			return undefined;
		}

		return Array.isArray(rawAuthorization)
			? rawAuthorization[0]
			: rawAuthorization;
	}

	async scanBuffer(buffer: Buffer): Promise<ScanResult> {
		if (!clamavConfig.scanEnabled || !this.clamscan) {
			return { isInfected: false, viruses: [], scanResult: null };
		}

		const stream = require("node:stream");
		const fileStream = new stream.Readable();
		fileStream.push(buffer);
		fileStream.push(null);
		const result = await this.clamscan.scanStream(fileStream);
		return {
			isInfected: result.isInfected,
			viruses: result.viruses,
			scanResult: result,
		};
	}

	async scanFile(filePath: string): Promise<ScanResult> {
		const result = await this.clamscan.scanFile(filePath);
		return {
			isInfected: result.isInfected,
			viruses: result.viruses,
			scanResult: result,
		};
	}
}

export interface ScanResult {
	isInfected: boolean;
	viruses: string[];
	scanResult: any;
}
