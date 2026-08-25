import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parentPort, workerData } from "node:worker_threads";
import { EBase64Type } from "@/so/modules/minio/minio.type";
import { PDFDocument, PDFImage, rgb, StandardFonts } from "pdf-lib";
import type { TPdfPlaceholderStamp } from "./workflow-pdf-stamp";

type TWorkerInput = {
	source: Buffer;
	contentType: EBase64Type;
	stamps: TPdfPlaceholderStamp[];
};

type TTextBox = {
	page: number;
	top: number;
	left: number;
	width: number;
	height: number;
	text: string;
};

const normalize = (value: string) => value.replace(/\s+/g, "").toLowerCase();

function decodeXml(value: string): string {
	return value
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'");
}

function attribute(value: string, name: string): number {
	const match = new RegExp(`${name}="(\\d+(?:\\.\\d+)?)"`).exec(value);
	return Number(match?.[1] ?? 0);
}

async function extractTextBoxes(pdf: Buffer): Promise<{
	pages: Array<{ width: number; height: number }>;
	boxes: TTextBox[];
}> {
	const path = join(tmpdir(), `workflow-stamp-${randomUUID()}.pdf`);
	try {
		await fs.writeFile(path, pdf);
		const xml = await new Promise<string>((resolve, reject) => {
			execFile(
				"pdftohtml",
				["-xml", "-i", "-stdout", path],
				{ maxBuffer: 32 * 1024 * 1024, timeout: 60_000 },
				(error, stdout, stderr) =>
					error ? reject(new Error(stderr || error.message)) : resolve(stdout),
			);
		});
		const pages: Array<{ width: number; height: number }> = [];
		const boxes: TTextBox[] = [];
		const pagePattern = /<page\s+([^>]+)>([\s\S]*?)<\/page>/g;
		let pageMatch: RegExpExecArray | null;
		while ((pageMatch = pagePattern.exec(xml)) !== null) {
			const pageIndex = pages.length;
			pages.push({
				width: attribute(pageMatch[1], "width"),
				height: attribute(pageMatch[1], "height"),
			});
			const textPattern = /<text\s+([^>]+)>([\s\S]*?)<\/text>/g;
			let textMatch: RegExpExecArray | null;
			while ((textMatch = textPattern.exec(pageMatch[2])) !== null) {
				boxes.push({
					page: pageIndex,
					top: attribute(textMatch[1], "top"),
					left: attribute(textMatch[1], "left"),
					width: attribute(textMatch[1], "width"),
					height: attribute(textMatch[1], "height"),
					text: decodeXml(textMatch[2].replace(/<[^>]+>/g, "")),
				});
			}
		}
		return { pages, boxes };
	} finally {
		await fs.unlink(path).catch(() => undefined);
	}
}

async function pdfSource(input: TWorkerInput): Promise<Buffer> {
	if (input.contentType === EBase64Type.PDF) return Buffer.from(input.source);
	const convertible = new Set<EBase64Type>([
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
	]);
	if (!convertible.has(input.contentType)) {
		throw new Error(
			`workflow_pdf_stamp_unsupported_content_type:${input.contentType}`,
		);
	}
	// Worker threads start a fresh Node runtime and do not inherit the app's
	// `@/so/*` alias resolver. Resolve the emitted shared module relative to
	// this worker instead, so this works in the production dist tree as well.
	const { bufferToPdf } = require(
		join(
			__dirname,
			"../../../../../../../packages/be/src/modules/libre/doc-to-pdf-convertor",
		),
	) as typeof import("@/so/modules/libre/doc-to-pdf-convertor");
	return Buffer.from(
		await bufferToPdf(Buffer.from(input.source), input.contentType),
	);
}

async function embedImage(
	pdf: PDFDocument,
	asset?: TPdfPlaceholderStamp["signature"],
) {
	if (!asset) return null;
	const name =
		`${asset.fileInfo.fileName} ${asset.fileInfo.originalname}`.toLowerCase();
	if (name.endsWith(".png") || asset.fileInfo.contentType === EBase64Type.PNG) {
		return pdf.embedPng(asset.bytes);
	}
	if (
		name.endsWith(".jpg") ||
		name.endsWith(".jpeg") ||
		asset.fileInfo.contentType === EBase64Type.JPG ||
		asset.fileInfo.contentType === EBase64Type.JPEG
	) {
		return pdf.embedJpg(asset.bytes);
	}
	return null;
}

async function stamp(input: TWorkerInput): Promise<Buffer> {
	const source = await pdfSource(input);
	const layout = await extractTextBoxes(source);
	const pdf = await PDFDocument.load(source);
	const font = await pdf.embedFont(StandardFonts.Helvetica);

	for (const target of input.stamps) {
		const box = layout.boxes.find((candidate) =>
			normalize(candidate.text).includes(normalize(target.placeholder)),
		);
		if (!box) continue;
		const page = pdf.getPages()[box.page];
		const sourcePage = layout.pages[box.page];
		if (!page || !sourcePage.width || !sourcePage.height) continue;
		const { width: pdfWidth, height: pdfHeight } = page.getSize();
		const xScale = pdfWidth / sourcePage.width;
		const yScale = pdfHeight / sourcePage.height;
		const x = box.left * xScale;
		const width = Math.max(box.width * xScale, 64);
		const height = Math.max(box.height * yScale, 16);
		const y = pdfHeight - (box.top + box.height) * yScale;
		page.drawRectangle({
			x: x - 1,
			y: y - 1,
			width: width + 2,
			height: height + 2,
			color: rgb(1, 1, 1),
		});

		if (target.text) {
			page.drawText(target.text, {
				x,
				y: y + Math.max(1, height * 0.15),
				size: Math.min(10, Math.max(6, height * 0.7)),
				font,
			});
			continue;
		}
		const images = [
			await embedImage(pdf, target.signature),
			await embedImage(pdf, target.teeter),
		].filter((image): image is PDFImage => Boolean(image));
		let cursor = x;
		for (const image of images) {
			const scaled = image.scaleToFit(
				Math.max(width, 72),
				Math.max(height * 2.5, 36),
			);
			page.drawImage(image, {
				x: cursor,
				y,
				width: scaled.width,
				height: scaled.height,
			});
			cursor += scaled.width + 4;
		}
	}
	return Buffer.from(await pdf.save());
}

void (async () => {
	try {
		const pdf = await stamp(workerData as TWorkerInput);
		parentPort?.postMessage({ pdf });
	} catch (error) {
		parentPort?.postMessage({
			error: error instanceof Error ? error.message : String(error),
		});
	}
})();
