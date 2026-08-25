import {
	BadRequestException,
	Controller,
	Post,
	Query,
	StreamableFile,
	UploadedFile,
	UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
	ApiBearerAuth,
	ApiBody,
	ApiConsumes,
	ApiOkResponse,
	ApiOperation,
	ApiQuery,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { memoryStorage } from "multer";
import { DmsErrors } from "src/util/dms-errors";
import { OcrService } from "../services/ocr.service";
import type { OcrLanguage, OcrWord } from "../services/tesseract-pool.service";

function detectMimeFromBytes(buf: Buffer): string | null {
	const b = (offset: number, ...bytes: number[]) =>
		bytes.every((v, i) => buf[offset + i] === v);

	if (b(0, 0x89, 0x50, 0x4e, 0x47)) return "image/png";
	if (b(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
	if (b(0, 0x25, 0x50, 0x44, 0x46)) return "application/pdf";
	if (b(0, 0x42, 0x4d)) return "image/bmp";
	if (b(0, 0x49, 0x49, 0x2a, 0x00) || b(0, 0x4d, 0x4d, 0x00, 0x2a))
		return "image/tiff";
	if (b(0, 0x52, 0x49, 0x46, 0x46) && b(8, 0x57, 0x45, 0x42, 0x50))
		return "image/webp";

	return null;
}

// ─── Response shape ────────────────────────────────────────────────────────────

export interface OcrExtractResponse {
	text: string;
	language: string;
	durationMs: number;
	wordCount: number;
	charCount: number;
	pageCount: number;
	words: OcrWord[];
}

// ─── Shared upload config ──────────────────────────────────────────────────────

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const uploadInterceptor = FileInterceptor("file", {
	storage: memoryStorage(),
	limits: { fileSize: MAX_UPLOAD_BYTES },
});

// ─── Controller ────────────────────────────────────────────────────────────────

@Controller({ path: "ocr", version: "1" })
@ApiTags("OCR")
@ApiBearerAuth()
// OCR is compute-heavy; restrict to 10 requests per minute per client,
// overriding the global 60-req/min default.
@Throttle({ default: { limit: 10, ttl: 60_000 } })
export class OcrController {
	constructor(private readonly ocrService: OcrService) {}

	/**
	 * Extract text from an image or PDF.
	 * Returns the raw text, per-word bounding boxes and confidence scores,
	 * and timing information so the client can drop the fake progress simulation.
	 */
	@Post("extract")
	@ApiOperation({
		summary:
			"Extract text from an image or PDF (max 50 MB). Returns text, word-level bounding boxes, and timing.",
	})
	@ApiConsumes("multipart/form-data")
	@ApiBody({
		schema: {
			type: "object",
			required: ["file"],
			properties: {
				file: { type: "string", format: "binary" },
			},
		},
	})
	@ApiQuery({
		name: "language",
		required: false,
		enum: ["eng", "amh", "eng+amh"],
		description:
			"Language of the document text. Routes the request to a dedicated Tesseract worker for that language.",
	})
	@ApiOkResponse({
		schema: {
			properties: {
				text: { type: "string" },
				language: { type: "string" },
				durationMs: { type: "number" },
				wordCount: { type: "number" },
				charCount: { type: "number" },
				pageCount: { type: "number" },
				words: {
					type: "array",
					items: {
						type: "object",
						properties: {
							text: { type: "string" },
							confidence: { type: "number" },
							bbox: {
								type: "object",
								properties: {
									x0: { type: "number" },
									y0: { type: "number" },
									x1: { type: "number" },
									y1: { type: "number" },
								},
							},
						},
					},
				},
			},
		},
	})
	@ApiResponse({ status: 400, description: "Missing file or unsupported type" })
	@ApiResponse({ status: 429, description: "Rate limit exceeded" })
	@UseInterceptors(uploadInterceptor)
	async extractText(
		@UploadedFile() file: Express.Multer.File,
		@Query("language") language: OcrLanguage = "eng+amh",
	): Promise<OcrExtractResponse> {
		const { buffer, detectedMime } = this.validateUpload(file);

		const t0 = Date.now();
		const result = await this.ocrService.extractFull(buffer, detectedMime, {
			lang: language,
		});
		const durationMs = Date.now() - t0;

		const allWords: OcrWord[] = result.pages.flatMap((p) => p.words);

		return {
			text: result.text,
			language,
			durationMs,
			wordCount: allWords.filter((w) => w.text.trim()).length,
			charCount: result.text.length,
			pageCount: result.pages.length,
			words: allWords,
		};
	}

	/**
	 * Convert an image or PDF to a fully text-searchable PDF.
	 * The returned PDF has the original image as the visible layer and an
	 * invisible text layer with Tesseract word positions, so any PDF viewer
	 * can search and copy text while displaying the original scan.
	 */
	@Post("searchable-pdf")
	@ApiOperation({
		summary:
			"Convert an image or PDF to a searchable PDF with an invisible text overlay (max 50 MB).",
	})
	@ApiConsumes("multipart/form-data")
	@ApiBody({
		schema: {
			type: "object",
			required: ["file"],
			properties: {
				file: { type: "string", format: "binary" },
			},
		},
	})
	@ApiQuery({
		name: "language",
		required: false,
		enum: ["eng", "amh", "eng+amh"],
		description:
			"Language of the document text. Routes the request to a dedicated Tesseract worker for that language.",
	})
	@ApiResponse({ status: 200, description: "Searchable PDF binary" })
	@ApiResponse({ status: 400, description: "Missing file or unsupported type" })
	@ApiResponse({ status: 429, description: "Rate limit exceeded" })
	@UseInterceptors(uploadInterceptor)
	async getSearchablePdf(
		@UploadedFile() file: Express.Multer.File,
		@Query("language") language: OcrLanguage = "eng+amh",
	): Promise<StreamableFile> {
		const { buffer, detectedMime } = this.validateUpload(file);

		const result = await this.ocrService.extractFull(buffer, detectedMime, {
			includeImages: true,
			lang: language,
		});

		const pdfBuffer = await this.ocrService.createSearchablePdf(result.pages);

		const filename = `searchable-${Date.now()}.pdf`;

		return new StreamableFile(pdfBuffer, {
			type: "application/pdf",
			disposition: `attachment; filename="${filename}"`,
			length: pdfBuffer.length,
		});
	}

	// ─── Shared validation ─────────────────────────────────────────────────────

	private validateUpload(file: Express.Multer.File): {
		buffer: Buffer;
		detectedMime: string;
	} {
		if (!file?.buffer?.length) {
			throw new BadRequestException(DmsErrors.FILE_REQUIRED);
		}

		const detectedMime = detectMimeFromBytes(file.buffer);

		if (!detectedMime || !this.ocrService.isAllowedMimeType(detectedMime)) {
			throw new BadRequestException(DmsErrors.UNSUPPORTED_FILE_TYPE);
		}

		return { buffer: file.buffer, detectedMime };
	}
}
