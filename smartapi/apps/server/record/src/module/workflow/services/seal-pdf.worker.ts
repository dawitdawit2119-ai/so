import { parentPort, workerData } from "node:worker_threads";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument, PDFImage, PDFFont } from "pdf-lib";
import * as fontkit from "@pdf-lib/fontkit";
import { Client } from "minio";
import {
	EBase64Type,
	EMinioBucket,
	MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import { Readable } from "node:stream";
import { SealedPdfResult, SealWorkerParams } from "./seal-pdf";
import { randomUUID } from "node:crypto";
import { bufferToPdf } from "@/so/modules/libre/doc-to-pdf-convertor";
import { protectPdf, unprotectPdf } from "src/utils/pdf-protection";

const SIGNATURE_WIDTH = 105;
const SIGNATURE_HEIGHT = 50;
const SIGNATURE_HORIZONTAL_GAP = 120;
const SIGNATURE_ROW_HEIGHT = 75;
const SIGNER_NAME_FONT_SIZE = 9;
const SIGNER_NAME_MARGIN = 4;

async function embedSignatureFont(pdfDoc: PDFDocument): Promise<PDFFont> {
	pdfDoc.registerFontkit(fontkit);
	const fontPath = join(
		process.cwd(),
		"dist/apps/server/record/src/assets/fonts/Power Geez Unicode 1.TTF",
	);
	const fontBytes = readFileSync(fontPath);
	return pdfDoc.embedFont(fontBytes, { subset: true });
}

// helper to fetch a buffer from MinIO
async function fetchFromMinio(
	client: Client,
	fileInfo: MinioFileOptions,
): Promise<Buffer> {
	console.log(
		`[Worker] Fetching from MinIO: bucket=${process.env.MINIO_BUCKET} file=${fileInfo.fileName}`,
	);
	const stream: Readable = await client.getObject(
		process.env.MINIO_BUCKET,
		fileInfo.fileName,
	);
	const chunks: Buffer[] = [];

	for await (const chunk of stream) {
		chunks.push(chunk as Buffer);
	}

	const buffer = Buffer.concat(chunks);
	console.log(
		`[Worker] Fetched ${buffer.length} bytes from MinIO: ${fileInfo.fileName}`,
	);
	return buffer;
}

// helper to upload a buffer to MinIO
async function uploadToMinio(
	client: Client,
	fileName: string,
	buffer: Uint8Array | Buffer,
	contentType: EBase64Type = EBase64Type.PDF,
): Promise<MinioFileOptions> {
	const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
	const name = `${fileName}_${randomUUID()}.pdf`;

	const baseName = fileName.replace(/\.[^/.]+$/, ""); // remove extension if any
	const fileInfo: MinioFileOptions = {
		bucket: process.env.MINIO_BUCKET,
		fileName: name,
		contentType: contentType,
		originalname: baseName,
		size: Buffer.byteLength(buffer),
	};

	console.log(
		`[Worker] Uploading sealed PDF to MinIO: ${name} (${buf.length} bytes)`,
	);
	await client.putObject(process.env.MINIO_BUCKET, name, buf, buf.length, {
		"Content-Type": contentType,
	});
	console.log(`[Worker] Upload complete: ${name}`);

	return fileInfo;
}

(async () => {
	try {
		const {
			minioConfig,
			pdfFileInfos,
			sealFileInfo,
			collaboratorSignatures,
			x = 50,
			y = 50,
			width = 105,
			height = 105,
		}: SealWorkerParams = workerData;

		console.log("[Worker] Starting PDF sealing process");
		console.log(`[Worker] Total attachments received: ${pdfFileInfos.length}`);
		console.log(`[Worker] Seal file: ${sealFileInfo?.fileName ?? "none"}`);
		console.log(
			`[Worker] Collaborator signatures: ${collaboratorSignatures?.length ?? 0}`,
		);
		console.log(
			`[Worker] MinIO endpoint: ${minioConfig.endPoint}:${minioConfig.port}`,
		);

		const client = new Client(minioConfig);

		// Fetch seal image
		let sealBuffer: Buffer | null = null;
		if (sealFileInfo) {
			console.log("[Worker] Fetching seal image from MinIO...");
			sealBuffer = await fetchFromMinio(client, sealFileInfo);
			console.log(
				`[Worker] Seal image fetched: ${sealBuffer.length} bytes, originalname=${sealFileInfo.originalname}`,
			);
		} else {
			console.log("[Worker] No seal file provided — skipping seal image");
		}

		// Fetch signature images
		console.log(
			`[Worker] Fetching ${collaboratorSignatures?.length ?? 0} signature image(s) from MinIO...`,
		);
		const signatureBuffers = await Promise.all(
			collaboratorSignatures?.map((signature) =>
				fetchFromMinio(client, signature.fileInfo),
			) ?? [],
		);
		console.log("[Worker] All signature images fetched");

		// Determine seal image type
		let sealImageBytes: Uint8Array | null = null;
		let imageType: "png" | "jpg" | null = null;

		if (sealBuffer && sealFileInfo) {
			if (sealFileInfo.originalname.endsWith(".png")) {
				sealImageBytes = sealBuffer;
				imageType = "png";
				console.log("[Worker] Seal image type: PNG");
			} else if (
				sealFileInfo.originalname.endsWith(".jpg") ||
				sealFileInfo.originalname.endsWith(".jpeg")
			) {
				sealImageBytes = sealBuffer;
				imageType = "jpg";
				console.log("[Worker] Seal image type: JPG");
			} else {
				throw new Error(
					"Unsupported seal format. Only PNG and JPG are supported.",
				);
			}
		}

		// Map signature buffers to typed entries
		const signatureImageBytes: {
			bytes: Uint8Array;
			type: "png" | "jpg";
			name: string;
		}[] =
			collaboratorSignatures?.map((signature, index) => {
				const originalname = signature.fileInfo.originalname;
				console.log(
					`[Worker] Signature[${index}] name="${signature.name}" originalname=${originalname}`,
				);
				if (originalname.endsWith(".png")) {
					return {
						bytes: signatureBuffers[index],
						type: "png",
						name: signature.name,
					};
				}
				if (originalname.endsWith(".jpg") || originalname.endsWith(".jpeg")) {
					return {
						bytes: signatureBuffers[index],
						type: "jpg",
						name: signature.name,
					};
				}

				throw new Error(
					"Unsupported signature format. Only PNG and JPG are supported.",
				);
			}) ?? [];

		const validContentTypes = [
			EBase64Type.DOC,
			EBase64Type.DOCX,
			EBase64Type.APPLICATION_DOC,
			EBase64Type.APPLICATION_DOCX,
			EBase64Type.PPT,
			EBase64Type.PPTX,
			EBase64Type.APPLICATION_PPT,
			EBase64Type.APPLICATION_PPTX,
			EBase64Type.XLS,
			EBase64Type.XLSX,
			EBase64Type.APPLICATION_XLS,
			EBase64Type.APPLICATION_XLSX,
			EBase64Type.PDF,
		];

		// Loop through PDFs and seal them
		const sealedBuffers: SealedPdfResult[] = [];

		for (const [attachmentIndex, attachment] of pdfFileInfos.entries()) {
			console.log(
				`[Worker] Processing attachment [${attachmentIndex + 1}/${pdfFileInfos.length}]: id=${attachment.id} contentType=${attachment.fileInfo.contentType} fileName=${attachment.fileInfo.fileName}`,
			);

			if (!validContentTypes.includes(attachment.fileInfo.contentType)) {
				console.warn(
					`[Worker] Skipping attachment id=${attachment.id} — unsupported contentType: ${attachment.fileInfo.contentType}`,
				);
				continue;
			}

			const isPdf = attachment.fileInfo.contentType === EBase64Type.PDF;
			console.log(
				`[Worker] File is ${isPdf ? "already a PDF" : "a non-PDF document — will convert to PDF"}`,
			);

			const fileBuffer = await fetchFromMinio(client, attachment.fileInfo);

			let pdfBuffer: Buffer;
			if (isPdf) {
				pdfBuffer = fileBuffer;
				console.log(
					`[Worker] Using raw PDF buffer (${fileBuffer.length} bytes)`,
				);
			} else {
				console.log(
					`[Worker] Converting to PDF via LibreOffice (contentType=${attachment.fileInfo.contentType})...`,
				);
				pdfBuffer = await bufferToPdf(
					fileBuffer,
					attachment.fileInfo.contentType,
				);
				console.log(
					`[Worker] Conversion complete — PDF buffer size: ${pdfBuffer.length} bytes`,
				);
			}

			console.log("[Worker] Loading PDF document with pdf-lib...");
			let pdfDoc: PDFDocument;
			try {
				pdfDoc = await PDFDocument.load(pdfBuffer);
			} catch {
				// Attachment is protected (ours or the uploader's) — drop protection to seal it.
				console.log("[Worker] PDF is protected — decrypting before sealing...");
				pdfDoc = await PDFDocument.load(await unprotectPdf(pdfBuffer));
			}

			const pages = pdfDoc.getPages();
			console.log(`[Worker] PDF loaded — page count: ${pages.length}`);

			// Embed seal image
			let seal: PDFImage | null = null;
			if (sealImageBytes && imageType) {
				console.log(
					`[Worker] Embedding seal image (${imageType.toUpperCase()}) into PDF...`,
				);
				seal =
					imageType === "png"
						? await pdfDoc.embedPng(sealImageBytes)
						: await pdfDoc.embedJpg(sealImageBytes);
				console.log("[Worker] Seal image embedded");
			} else {
				console.log("[Worker] No seal image to embed");
			}

			// Embed signature images
			console.log(
				`[Worker] Embedding ${signatureImageBytes.length} signature image(s) into PDF...`,
			);
			const signatures: { image: PDFImage; name: string }[] = await Promise.all(
				signatureImageBytes.map(async (signature, i) => {
					console.log(
						`[Worker] Embedding signature[${i}] "${signature.name}" (${signature.type.toUpperCase()})...`,
					);
					const image =
						signature.type === "png"
							? await pdfDoc.embedPng(signature.bytes)
							: await pdfDoc.embedJpg(signature.bytes);
					return { image, name: signature.name };
				}),
			);
			console.log("[Worker] All signature images embedded");

			const nameFont = signatures.some((s) => s.name)
				? await embedSignatureFont(pdfDoc)
				: null;
			if (nameFont) {
				console.log("[Worker] Amharic signature font loaded");
			}

			// Draw seal on every page
			if (seal) {
				console.log(`[Worker] Drawing seal on ${pages.length} page(s)...`);
				for (const page of pages) {
					const { width } = page.getSize();

					page.drawImage(seal, {
						x: width - 120,
						y: 100,
						width: 105,
						height: 105,
					});
				}
				console.log("[Worker] Seal drawn on all pages");
			}

			// Draw signatures on every page
			if (signatures.length > 0) {
				console.log(
					`[Worker] Drawing ${signatures.length} signature(s) on ${pages.length} page(s)...`,
				);
				for (const page of pdfDoc.getPages()) {
					let xPos = 50;
					const { width: pageWidth } = page.getSize();
					const totalWidth = signatures.length * SIGNATURE_HORIZONTAL_GAP + 50;
					const rows = Math.ceil(totalWidth / pageWidth);
					let yPos = (rows - 1) * SIGNATURE_ROW_HEIGHT + 130;

					for (const signature of signatures) {
						page.drawImage(signature.image, {
							x: xPos,
							y: yPos,
							width: SIGNATURE_WIDTH,
							height: SIGNATURE_HEIGHT,
						});

						if (signature.name && nameFont) {
							const textWidth = nameFont.widthOfTextAtSize(
								signature.name,
								SIGNER_NAME_FONT_SIZE,
							);
							const textX = xPos + (SIGNATURE_WIDTH - textWidth) / 2;
							page.drawText(signature.name, {
								x: textX,
								y: yPos - SIGNER_NAME_MARGIN - SIGNER_NAME_FONT_SIZE,
								size: SIGNER_NAME_FONT_SIZE,
								font: nameFont,
							});
						}

						if (xPos > pageWidth - 50) {
							xPos = 50;
							yPos -= SIGNATURE_ROW_HEIGHT;
						}
						xPos += SIGNATURE_HORIZONTAL_GAP;
					}
				}
				console.log("[Worker] Signatures drawn on all pages");
			}

			console.log("[Worker] Saving modified PDF...");
			const modified = await protectPdf(await pdfDoc.save());
			console.log(`[Worker] PDF saved — output size: ${modified.length} bytes`);

			const uploadName = `${EMinioBucket.SEALED_ATTACHMENTS}sealed_${attachment.fileInfo.originalname}.pdf`;
			const fileInfo = await uploadToMinio(
				client,
				uploadName,
				modified,
				EBase64Type.PDF,
			);
			sealedBuffers.push({ fileInfo: fileInfo, id: attachment.id });
			console.log(
				`[Worker] Attachment [${attachmentIndex + 1}/${pdfFileInfos.length}] sealed and uploaded: ${fileInfo.fileName}`,
			);
		}

		console.log(
			`[Worker] All done — posting ${sealedBuffers.length} sealed result(s) to parent`,
		);
		parentPort?.postMessage(sealedBuffers);
	} catch (err: unknown) {
		const message = err instanceof Error ? err.message : String(err);
		const stack = err instanceof Error ? err.stack : undefined;
		console.error(`[Worker] Fatal error: ${message}`);
		if (stack) console.error(stack);
		parentPort?.postMessage({ error: message });
	}
})();
