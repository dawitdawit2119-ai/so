import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { promisify } from "node:util";
import { DocumentOcr } from "@/so/entities/dms/document/document-ocr.entity";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket } from "@/so/modules/minio/minio.type";
import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PDFDocument, StandardFonts } from "pdf-lib";
import * as sharp from "sharp";
import { extractContentFromBuffer } from "src/util/extract-content";
import { Repository } from "typeorm";
import { DocumentOcrRepository } from "../repositories/document-ocr.repository";
import {
	OcrLanguage,
	OcrPageResult,
	OcrWord,
	TesseractPoolService,
} from "./tesseract-pool.service";

export { OcrWord, OcrPageResult };

const execFileAsync = promisify(execFile);

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_OCR_TEXT_LENGTH = 1_000_000;
const MAX_RETRIES = 3;
const CONCURRENCY = Math.max(
	1,
	Number.parseInt(process.env.OCR_POOL_SIZE ?? "3", 10),
);

// DPI used for both rasterization and telling Tesseract the image resolution.
// All PDF coordinate math assumes this constant.
const OCR_DPI = 300;

const IMAGE_MIME_TYPES = new Set([
	"image/png",
	"image/jpeg",
	"image/jpg",
	"image/tiff",
	"image/bmp",
	"image/webp",
]);

const TEXTRACT_MIME_TYPES = new Set([
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.presentationml.presentation",
	"application/vnd.ms-powerpoint",
	"text/plain",
	"text/html",
	"text/csv",
	"text/rtf",
]);

/** One page worth of OCR output, optionally with the source image for PDF generation. */
export interface OcrPageFullResult extends OcrPageResult {
	/** EXIF-corrected source image. Only populated when includeImages=true. */
	imageBuffer: Buffer | null;
}

/** Full OCR result returned to the API layer. */
export interface OcrExtractFullResult {
	text: string;
	pages: OcrPageFullResult[];
}

@Injectable()
export class OcrService implements OnModuleInit {
	private readonly logger = new Logger(OcrService.name);
	private activeCount = 0;
	private readonly pending: string[] = [];
	private readonly allowedMimeTypes: Set<string> = new Set([
		...IMAGE_MIME_TYPES,
		...TEXTRACT_MIME_TYPES,
		"application/pdf",
	]);
	// Buffers pre-fetched by uploadStatus() so processVersion() skips a redundant MinIO round-trip.
	private readonly prefetchedBuffers = new Map<string, Buffer>();

	constructor(
		@InjectRepository(DocumentVersion)
		private readonly versionRepo: Repository<DocumentVersion>,
		@InjectRepository(DocumentOcr)
		private readonly ocrRepo: Repository<DocumentOcr>,
		private readonly documentOcrRepository: DocumentOcrRepository,
		private readonly fileUploadService: FileUploadService,
		private readonly tesseractPool: TesseractPoolService,
	) {}

	// ─── Background document-version queue ────────────────────────────────────

	onModuleInit(): void {
		void this.recoverPendingOcr().catch((err: Error) => {
			this.logger.error(
				`OCR startup recovery skipped: ${err.message}`,
				err.stack,
			);
		});
	}

	private async recoverPendingOcr(): Promise<void> {
		await this.documentOcrRepository.resetStuckProcessing();

		const BATCH_SIZE = 100;
		let skip = 0;
		let recovered = 0;
		let total: number;
		do {
			const { items, count } = await this.documentOcrRepository.findAllPending(
				skip,
				BATCH_SIZE,
			);
			total = count;
			for (const r of items) this.enqueue(r.documentVersionId);
			recovered += items.length;
			skip += BATCH_SIZE;
		} while (skip < total);

		if (recovered > 0) {
			this.logger.log(`OCR: recovered ${recovered} pending version(s)`);
		}
	}

	isAllowedMimeType(mime: string): boolean {
		return this.allowedMimeTypes.has(mime);
	}

	scheduleOcr(versionId: string, prefetchedBuffer?: Buffer): void {
		if (prefetchedBuffer) {
			this.prefetchedBuffers.set(versionId, prefetchedBuffer);
		}
		// Create the document_ocr record asynchronously then enqueue.
		this.versionRepo
			.findOne({
				where: { id: versionId },
				select: { id: true, ocrLanguage: true },
			})
			.then((version) => {
				return this.ocrRepo.save(
					this.ocrRepo.create({
						documentVersionId: versionId,
						status: "pending",
						attempts: 0,
						language: version?.ocrLanguage ?? null,
					}),
				);
			})
			.catch((err) =>
				this.logger.error(
					`OCR: failed to create ocr record for ${versionId}: ${(err as Error)?.message}`,
				),
			)
			.finally(() => this.enqueue(versionId));
	}

	private enqueue(versionId: string): void {
		this.pending.push(versionId);
		this.drainVersionQueue();
	}

	private drainVersionQueue(): void {
		while (this.activeCount < CONCURRENCY && this.pending.length > 0) {
			const versionId = this.pending.shift();
			this.activeCount++;
			this.processVersion(versionId)
				.catch((err) =>
					this.logger.error(
						`OCR unhandled error for ${versionId}: ${(err as Error)?.message}`,
					),
				)
				.finally(() => {
					this.activeCount--;
					this.drainVersionQueue();
				});
		}
	}

	private async processVersion(versionId: string): Promise<void> {
		const [version, ocrRecord] = await Promise.all([
			this.versionRepo.findOne({
				where: { id: versionId },
				select: { id: true, fileInfo: true, ocrLanguage: true },
			}),
			this.documentOcrRepository.findByVersionId(versionId),
		]);

		if (!version) {
			this.logger.warn(`OCR: version ${versionId} not found, skipping`);
			return;
		}
		if (!ocrRecord) {
			this.logger.warn(`OCR: no ocr record for version ${versionId}, skipping`);
			return;
		}

		if ((ocrRecord.attempts ?? 0) >= MAX_RETRIES) {
			await this.ocrRepo.update(ocrRecord.id, { status: "failed" });
			this.logger.warn(`OCR: version ${versionId} reached max retries`);
			return;
		}

		await this.ocrRepo.update(ocrRecord.id, {
			status: "processing",
			attempts: (ocrRecord.attempts ?? 0) + 1,
		});

		try {
			// Reuse buffer pre-fetched by uploadStatus() if available; otherwise fetch from MinIO.
			const buffer =
				this.prefetchedBuffers.get(versionId) ??
				(await this.fileUploadService.getBuffer(version.fileInfo));
			this.prefetchedBuffers.delete(versionId);

			if (buffer.length > MAX_FILE_BYTES) {
				this.logger.warn(
					`OCR: version ${versionId} skipped — file too large (${buffer.length} bytes)`,
				);
				await this.ocrRepo.update(ocrRecord.id, { status: "failed" });
				return;
			}

			const lang = (ocrRecord.language ??
				version.ocrLanguage ??
				"eng+amh") as OcrLanguage;
			const raw = await this.extractText(
				buffer,
				version.fileInfo?.contentType ?? "",
				lang,
			);
			const text = (raw ?? "").slice(0, MAX_OCR_TEXT_LENGTH);

			await this.ocrRepo.update(ocrRecord.id, {
				ocrText: text,
				status: "done",
			});
			this.logger.log(`OCR: version ${versionId} done (${text.length} chars)`);

			this.generateThumbnail(
				versionId,
				buffer,
				version.fileInfo?.contentType ?? "",
			).catch((err) =>
				this.logger.warn(
					`Thumbnail failed for ${versionId}: ${(err as Error)?.message}`,
				),
			);
		} catch (err) {
			this.logger.error(
				`OCR: version ${versionId} failed — ${(err as Error)?.message}`,
			);
			const refreshed =
				await this.documentOcrRepository.findByVersionId(versionId);
			const finalStatus =
				(refreshed?.attempts ?? 0) >= MAX_RETRIES ? "failed" : "pending";
			await this.ocrRepo.update(ocrRecord.id, { status: finalStatus });
			if (finalStatus === "pending") {
				setTimeout(() => this.enqueue(versionId), 30_000);
			}
		}
	}

	// ─── Text-only extraction (background queue path) ─────────────────────────

	async extractText(
		buffer: Buffer,
		mimeType: string,
		lang: OcrLanguage = "eng+amh",
	): Promise<string> {
		const mime = mimeType.toLowerCase().split(";")[0].trim();

		if (IMAGE_MIME_TYPES.has(mime)) {
			const rotated = await this.autoRotate(buffer, lang);
			return this.runTesseractOnBuffer(rotated, "png", lang);
		}

		if (mime === "application/pdf") return this.ocrPdf(buffer, lang);

		if (TEXTRACT_MIME_TYPES.has(mime)) return extractContentFromBuffer(buffer);

		return extractContentFromBuffer(buffer);
	}

	// ─── Rich extraction (API path) ────────────────────────────────────────────

	/**
	 * Full extraction returning per-word bounding boxes for the API.
	 * Pass includeImages=true only when you intend to call createSearchablePdf(),
	 * as it keeps page image buffers in memory.
	 */
	async extractFull(
		buffer: Buffer,
		mimeType: string,
		options: { includeImages?: boolean; lang?: OcrLanguage } = {},
	): Promise<OcrExtractFullResult> {
		const mime = mimeType.toLowerCase().split(";")[0].trim();
		const { includeImages = false, lang = "eng+amh" } = options;

		if (IMAGE_MIME_TYPES.has(mime)) {
			const rotated = await this.autoRotate(buffer, lang);
			const page = await this.runTesseractOnBufferFull(rotated, "png", lang);
			return {
				text: page.text,
				pages: [{ ...page, imageBuffer: includeImages ? rotated : null }],
			};
		}

		if (mime === "application/pdf") {
			return this.ocrPdfFull(buffer, includeImages, lang);
		}

		// Office documents and plain text: extract content but no word bboxes
		const text = await extractContentFromBuffer(buffer);
		return { text, pages: [{ text, words: [], imageBuffer: null }] };
	}

	// ─── Searchable PDF generation ─────────────────────────────────────────────

	/**
	 * Builds a PDF where each page is the original image with an invisible text
	 * layer whose words are positioned at their Tesseract bounding-box coordinates.
	 * The result is fully text-searchable in any PDF viewer.
	 *
	 * Call extractFull(..., { includeImages: true }) before this, then pass
	 * the pages result.  Pages with null imageBuffer are silently skipped.
	 */
	async createSearchablePdf(pages: OcrPageFullResult[]): Promise<Buffer> {
		const pdfDoc = await PDFDocument.create();
		const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

		// Pixel → PDF-point conversion factor (image was processed at OCR_DPI)
		const ptsPerPx = 72 / OCR_DPI;

		for (const page of pages) {
			if (!page.imageBuffer) continue;

			// Always embed as PNG for consistent behaviour across all source formats.
			// sharp handles the conversion (no-op when already PNG).
			const pngBuffer = await sharp(page.imageBuffer).png().toBuffer();
			const embeddedImg = await pdfDoc.embedPng(pngBuffer);

			const pageWidthPts = embeddedImg.width * ptsPerPx;
			const pageHeightPts = embeddedImg.height * ptsPerPx;
			const pdfPage = pdfDoc.addPage([pageWidthPts, pageHeightPts]);

			// Visible layer: the original (EXIF-corrected) image
			pdfPage.drawImage(embeddedImg, {
				x: 0,
				y: 0,
				width: pageWidthPts,
				height: pageHeightPts,
			});

			// Invisible text layer: one drawText per word at its bbox position.
			// PDF y-axis is bottom-up; Tesseract bbox.y1 is the bottom of the word
			// in a top-down coordinate system, so we invert.
			for (const word of page.words) {
				if (!word.text.trim()) continue;

				const x = word.bbox.x0 * ptsPerPx;
				const y = pageHeightPts - word.bbox.y1 * ptsPerPx;
				const fontSize = Math.max(1, (word.bbox.y1 - word.bbox.y0) * ptsPerPx);

				try {
					pdfPage.drawText(word.text, {
						x,
						y,
						size: fontSize,
						font,
						// opacity: 0 makes the text invisible while keeping it in the
						// content stream so PDF viewers can search and copy it.
						opacity: 0,
					});
				} catch {
					// Skip words whose characters fall outside the standard font encoding
					// (e.g. Amharic script). The text remains in data.text even when the
					// invisible overlay is skipped.
				}
			}
		}

		return Buffer.from(await pdfDoc.save());
	}

	// ─── Private helpers ───────────────────────────────────────────────────────

	/**
	 * Auto-rotates an image based on its EXIF orientation tag and strips the tag
	 * afterwards to prevent double-rotation on re-read.
	 * Returns the original buffer unchanged if sharp cannot parse the image.
	 */
	// Step 1: EXIF correction (sharp reads the Orientation tag and applies it).
	// Step 2: Content-based rotation via Tesseract OSD — detects 90/180/270 degree
	//         rotations from scanners. Skipped for pure Amharic because the OSD
	//         engine is not trained on Ethiopic script.
	private async autoRotate(buffer: Buffer, lang: OcrLanguage): Promise<Buffer> {
		let corrected: Buffer;
		try {
			corrected = await sharp(buffer).rotate().toBuffer();
		} catch {
			corrected = buffer;
		}

		if (lang === "amh") return corrected;

		const deg = await this.detectContentRotation(corrected);
		if (deg === 0) return corrected;

		const tmpIn = path.join(os.tmpdir(), `osd-in-${randomUUID()}.png`);
		const tmpOut = path.join(os.tmpdir(), `osd-out-${randomUUID()}.png`);
		try {
			await fs.writeFile(tmpIn, corrected);
			await execFileAsync("magick", [tmpIn, "-rotate", String(deg), tmpOut], {
				timeout: 15_000,
			});
			return await fs.readFile(tmpOut);
		} catch {
			return corrected;
		} finally {
			await fs.unlink(tmpIn).catch(() => {});
			await fs.unlink(tmpOut).catch(() => {});
		}
	}

	// Runs Tesseract in OSD-only mode (PSM 0) and returns the clockwise rotation
	// angle needed to correct the image (0, 90, 180, or 270). Returns 0 on any
	// failure, including missing osd.traineddata or insufficient text on the page.
	private async detectContentRotation(
		buffer: Buffer,
	): Promise<0 | 90 | 180 | 270> {
		const tmpFile = path.join(os.tmpdir(), `osd-${randomUUID()}.png`);
		try {
			await fs.writeFile(tmpFile, buffer);
			const { stdout, stderr } = await execFileAsync(
				"tesseract",
				[tmpFile, "stdout", "--psm", "0", "--dpi", String(OCR_DPI)],
				{ timeout: 15_000 },
			);
			const match = (stdout + stderr).match(/Rotate:\s*(\d+)/);
			if (!match) return 0;
			const deg = Number.parseInt(match[1], 10);
			return deg === 90 || deg === 180 || deg === 270 ? deg : 0;
		} catch {
			return 0;
		} finally {
			await fs.unlink(tmpFile).catch(() => {});
		}
	}

	private async runTesseractOnBuffer(
		buffer: Buffer,
		ext: string,
		lang: OcrLanguage,
	): Promise<string> {
		const tmpFile = path.join(os.tmpdir(), `ocr-${randomUUID()}.${ext}`);
		try {
			await fs.writeFile(tmpFile, buffer);
			return await this.runTesseractOnFile(tmpFile, lang);
		} finally {
			await fs.unlink(tmpFile).catch(() => {});
		}
	}

	private async runTesseractOnBufferFull(
		buffer: Buffer,
		ext: string,
		lang: OcrLanguage,
	): Promise<OcrPageResult> {
		const tmpFile = path.join(os.tmpdir(), `ocr-${randomUUID()}.${ext}`);
		try {
			await fs.writeFile(tmpFile, buffer);
			return await this.runTesseractOnFileFull(tmpFile, lang);
		} finally {
			await fs.unlink(tmpFile).catch(() => {});
		}
	}

	private async runTesseractOnFile(
		filePath: string,
		lang: OcrLanguage,
	): Promise<string> {
		this.assertInsideTmpdir(filePath);
		const preprocessed = await this.preprocessImage(filePath);
		try {
			return await this.tesseractPool.recognize(preprocessed, lang);
		} finally {
			await fs.unlink(preprocessed).catch(() => {});
		}
	}

	private async runTesseractOnFileFull(
		filePath: string,
		lang: OcrLanguage,
	): Promise<OcrPageResult> {
		this.assertInsideTmpdir(filePath);
		const preprocessed = await this.preprocessImage(filePath);
		try {
			return await this.tesseractPool.recognizeFull(preprocessed, lang);
		} finally {
			await fs.unlink(preprocessed).catch(() => {});
		}
	}

	private assertInsideTmpdir(filePath: string): void {
		const resolved = path.resolve(filePath);
		const tmp = path.resolve(os.tmpdir());
		if (!resolved.startsWith(tmp + path.sep)) {
			throw new Error("OCR: rejected file path outside tmpdir");
		}
	}

	// Preprocess with ImageMagick: grayscale → normalize contrast → deskew → sharpen.
	// -deskew 40% corrects slight tilts (sub-degree scanner skew) that OSD does not
	// handle since OSD only detects 90/180/270 degree rotations.
	private async preprocessImage(inputPath: string): Promise<string> {
		const outputPath = `${inputPath}_pre.png`;
		await execFileAsync(
			"magick",
			[
				inputPath,
				"-colorspace",
				"Gray",
				"-normalize",
				"-deskew",
				"40%",
				"-unsharp",
				"0x1",
				"-density",
				String(OCR_DPI),
				outputPath,
			],
			{ timeout: 30_000 },
		);
		return outputPath;
	}

	private async ocrPdf(buffer: Buffer, lang: OcrLanguage): Promise<string> {
		const workDir = path.join(os.tmpdir(), `ocr-${randomUUID()}`);
		await fs.mkdir(workDir, { recursive: true });
		try {
			const pdfPath = path.join(workDir, "input.pdf");
			const pagePrefix = path.join(workDir, "page");
			await fs.writeFile(pdfPath, buffer);

			await execFileAsync(
				"pdftoppm",
				["-png", "-r", String(OCR_DPI), pdfPath, pagePrefix],
				{ timeout: 120_000 },
			);

			const files = await fs.readdir(workDir);
			const pageFiles = files
				.filter((f) => f.startsWith("page") && f.endsWith(".png"))
				.sort()
				.map((f) => path.join(workDir, f));

			if (pageFiles.length === 0) return extractContentFromBuffer(buffer);

			const texts = await Promise.all(
				pageFiles.map((p) => this.runTesseractOnFile(p, lang)),
			);
			return texts.join("\n\n");
		} finally {
			await fs.rm(workDir, { recursive: true, force: true });
		}
	}

	private async ocrPdfFull(
		buffer: Buffer,
		includeImages: boolean,
		lang: OcrLanguage,
	): Promise<OcrExtractFullResult> {
		const workDir = path.join(os.tmpdir(), `ocr-${randomUUID()}`);
		await fs.mkdir(workDir, { recursive: true });
		try {
			const pdfPath = path.join(workDir, "input.pdf");
			const pagePrefix = path.join(workDir, "page");
			await fs.writeFile(pdfPath, buffer);

			await execFileAsync(
				"pdftoppm",
				["-png", "-r", String(OCR_DPI), pdfPath, pagePrefix],
				{ timeout: 120_000 },
			);

			const files = await fs.readdir(workDir);
			const pageFiles = files
				.filter((f) => f.startsWith("page") && f.endsWith(".png"))
				.sort()
				.map((f) => path.join(workDir, f));

			if (pageFiles.length === 0) {
				const text = await extractContentFromBuffer(buffer);
				return { text, pages: [{ text, words: [], imageBuffer: null }] };
			}

			const pages: OcrPageFullResult[] = await Promise.all(
				pageFiles.map(async (pagePath) => {
					const [pageResult, imageBuffer] = await Promise.all([
						this.runTesseractOnFileFull(pagePath, lang),
						includeImages ? fs.readFile(pagePath) : Promise.resolve(null),
					]);
					return { ...pageResult, imageBuffer };
				}),
			);

			return {
				text: pages.map((p) => p.text).join("\n\n"),
				pages,
			};
		} finally {
			await fs.rm(workDir, { recursive: true, force: true });
		}
	}

	private async generateThumbnail(
		versionId: string,
		buffer: Buffer,
		mimeType: string,
	): Promise<void> {
		const mime = mimeType.toLowerCase().split(";")[0].trim();
		const workDir = path.join(os.tmpdir(), `thumb-${randomUUID()}`);
		await fs.mkdir(workDir, { recursive: true });

		try {
			let pngBuffer: Buffer;

			if (mime === "application/pdf") {
				const pdfPath = path.join(workDir, "input.pdf");
				const outPrefix = path.join(workDir, "thumb");
				await fs.writeFile(pdfPath, buffer);
				await execFileAsync(
					"pdftoppm",
					[
						"-png",
						"-r",
						"72",
						"-f",
						"1",
						"-l",
						"1",
						"-singlefile",
						pdfPath,
						outPrefix,
					],
					{ timeout: 30_000 },
				);
				const thumbFiles = await fs.readdir(workDir);
				const pageFile = thumbFiles.find(
					(f) => f.startsWith("thumb") && f.endsWith(".png"),
				);
				if (!pageFile) return;
				pngBuffer = await fs.readFile(path.join(workDir, pageFile));
			} else if (IMAGE_MIME_TYPES.has(mime)) {
				const inFile = path.join(workDir, `input.${mime.split("/")[1]}`);
				const outFile = path.join(workDir, "thumb.png");
				await fs.writeFile(inFile, buffer);
				await execFileAsync(
					"magick",
					[
						"-thumbnail",
						"300x300>",
						"-background",
						"white",
						"-flatten",
						inFile,
						outFile,
					],
					{ timeout: 30_000 },
				);
				pngBuffer = await fs.readFile(outFile);
			} else {
				return;
			}

			const key = `${EMinioBucket.DMS_DOCUMENTS}thumbnails/${versionId}.png`;
			await this.fileUploadService.uploadBufferAfterScan(
				process.env.MINIO_BUCKET,
				key,
				pngBuffer,
				pngBuffer.length,
			);
			await this.versionRepo.update(versionId, { thumbnailKey: key });
			this.logger.log(`Thumbnail stored for version ${versionId}`);
		} finally {
			await fs.rm(workDir, { recursive: true, force: true });
		}
	}
}
