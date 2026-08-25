import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { TRecordTemplateWithBase64 } from "@/so/utils/types/iam/record.type";
import * as Handlebars from "handlebars";
import puppeteer from "puppeteer-core";
import { addSealAndQrToPagesExceptLast } from "src/utils/template/service/pdfLibGenerationService";
import {
	buildPageMargins,
	parseMarginPx,
	resolvePdfPrintMargins,
	resolveTemplateSettingsForRender,
	resolveTemplateSettingsFromSamplePayload,
	toPuppeteerPdfMargin,
} from "src/module/record/services/resolve-template-settings";
import { TemplateConfigSnapshotPayload } from "@/so/entities/record/template/template_config_snapshot.entity";
import { registerHandlebarsHelpers } from "@/so/utils/helpers/handlebars.helper";
import { DataSource } from "typeorm";
import { footer } from "../templates/record/footer";
import { header } from "../templates/record/header";
import { DEFAULT_LETTER_TEMPLATE_CODE } from "src/module/template/utils/template-setting-keys";
import {
	getTemplateSettings,
	loadTemplateByCode,
} from "src/module/template/utils/load-template-settings";
import { buildLetterRenderViewModel } from "src/module/template/utils/letter-render-view-model";
import { ensureLetterTemplatePartials } from "../templates/record/register-letter-template-partials";
import {
	resolveClosingBlockAlignItems,
	resolveClosingFlexJustify,
	resolveSenderFlexJustify,
	formatLayoutPositionStyle,
	normalizeLayoutPosition,
} from "src/module/template/utils/letter-layout-config";

export function generatePdfInWorker(
	data: TRecordTemplateWithBase64,
	em: DataSource,
	fileUploadService: FileUploadService,
	mainTemplateOverride?: string,
	renderOptions?: RecordPdfRenderOptions,
): Promise<Buffer> {
	return generateRecordPdf(
		data,
		em,
		fileUploadService,
		undefined,
		mainTemplateOverride,
		renderOptions,
	);
}

export type RecordPdfRenderOptions = {
	useLiveConfig?: boolean;
	publishedConfig?: TemplateConfigSnapshotPayload | null;
	recordLayoutSnapshot?: TemplateConfigSnapshotPayload | null;
	recordLayoutOverrides?: Record<string, unknown> | null;
};

let urgentImageCache: string | null = null;
const fontDataUriCache = new Map<string, string>();

export const getFontDataUri = (filename: string): string => {
	const cached = fontDataUriCache.get(filename);
	if (cached !== undefined) return cached;
	try {
		const fontPath = join(
			process.cwd(),
			"dist/apps/server/record/src/assets/fonts",
			filename,
		);
		const base64 = fs.readFileSync(fontPath, "base64");
		const uri = `data:font/ttf;base64,${base64}`;
		fontDataUriCache.set(filename, uri);
		return uri;
	} catch (_error) {
		console.warn(`Font not found at expected path: ${filename}`);
		fontDataUriCache.set(filename, "");
		return "";
	}
};

const findChromeExecutablePath = (): string | undefined => {
	const candidates = [
		process.env.PUPPETEER_EXECUTABLE_PATH,
		process.env.CHROME_BIN,
		"/usr/bin/google-chrome",
		"/usr/bin/google-chrome-stable",
		"/usr/bin/chromium-browser",
		"/usr/bin/chromium",
		"/snap/bin/chromium",
	].filter(Boolean) as string[];

	return candidates.find((path) => fs.existsSync(path));
};

const buildPuppeteerLaunchOptions = () => {
	const executablePath = findChromeExecutablePath();

	return {
		headless: "new" as const,
		args: [
			"--no-sandbox",
			"--disable-setuid-sandbox",
			"--disable-dev-shm-usage",
		],
		...(executablePath
			? { executablePath }
			: {
					// puppeteer-core requires either executablePath or channel.
					channel: "chrome" as const,
				}),
	};
};

/** Lowercase NODE_ENV for PDF watermark; empty in production or when unset. */
const getEnvWatermarkForTemplate = (): string => {
	const raw = (process.env.NODE_ENV ?? "").trim().toLowerCase();
	if (!raw || raw === "production") {
		return "";
	}
	return `TEST: ${raw}`;
};

// Page dimensions in CSS pixels at 96 DPI for the formats Puppeteer supports
// here. Used to compute which PDF page the inline seal element lands on.
const PAGE_DIMENSIONS_PX: Record<
	"A4" | "letter",
	{ width: number; height: number }
> = {
	A4: { width: 794, height: 1123 },
	letter: { width: 816, height: 1056 },
};

// Mirror the comparison helpers that @bkrajendra/nestjs-pdf-lib registers
// inside generatePDF. The record template uses eq/and/or, so we must register
// them ourselves now that we render the PDF directly.
let recordHandlebarsHelpersRegistered = false;
const ensureRecordHandlebarsHelpers = (): void => {
	if (recordHandlebarsHelpersRegistered) return;
	registerHandlebarsHelpers();
	Handlebars.registerHelper({
		eq: (a: unknown, b: unknown) => a === b,
		ne: (a: unknown, b: unknown) => a !== b,
		lt: (a: unknown, b: unknown) => (a as number) < (b as number),
		gt: (a: unknown, b: unknown) => (a as number) > (b as number),
		lte: (a: unknown, b: unknown) => (a as number) <= (b as number),
		gte: (a: unknown, b: unknown) => (a as number) >= (b as number),
		and: (...args: unknown[]) => args.slice(0, -1).every(Boolean),
		or: (...args: unknown[]) => args.slice(0, -1).some(Boolean),
		first: (items: unknown) => (Array.isArray(items) ? items[0] : undefined),
		last: (items: unknown) =>
			Array.isArray(items) ? items[items.length - 1] : undefined,
		splitOnTilde: (text: unknown) => {
			if (text == null || text === "") return [];
			return String(text)
				.split("~")
				.map((part) => part.trim())
				.filter((part) => part.length > 0);
		},
		layoutClosingJustify: (align: unknown, preferredLanguage: unknown) =>
			resolveClosingFlexJustify(
				typeof align === "string"
					? (align as "auto" | "start" | "center" | "end")
					: "auto",
				preferredLanguage === "am" ? "am" : "en",
			),
		layoutClosingAlignItems: (align: unknown, preferredLanguage: unknown) =>
			resolveClosingBlockAlignItems(
				typeof align === "string"
					? (align as "auto" | "start" | "center" | "end")
					: "auto",
				preferredLanguage === "am" ? "am" : "en",
			),
		layoutSenderJustify: (align: unknown) =>
			resolveSenderFlexJustify(
				typeof align === "string"
					? (align as "auto" | "start" | "center" | "end")
					: "auto",
			),
		layoutPositionStyle: (position: unknown) =>
			formatLayoutPositionStyle(normalizeLayoutPosition(position)),
		add: (a: unknown, b: unknown) => Number(a) + Number(b),
	});
	recordHandlebarsHelpersRegistered = true;
};

// Render the record template with Puppeteer directly so we can measure where
// the inline seal element (`#inline-seal-wrapper`) ends up before producing
// the PDF. Returns the PDF buffer plus the 0-based page index that contains
// the inline seal (or null when no seal is rendered).
const renderRecordPdfWithSealLocation = async (
	templatePath: string,
	pdfOptions: any,
	templateData: Record<string, any>,
	launchOptions: ReturnType<typeof buildPuppeteerLaunchOptions>,
): Promise<{ pdfBuffer: Uint8Array; inlineSealPageIndex: number | null }> => {
	ensureRecordHandlebarsHelpers();
	ensureLetterTemplatePartials();

	const html = await fs.promises.readFile(templatePath, "utf8");
	const content = Handlebars.compile(html)(templateData);

	const format = (pdfOptions.format ?? "A4") as "A4" | "letter";
	const isLandscape = !!pdfOptions.landscape;
	const dims = PAGE_DIMENSIONS_PX[format] ?? PAGE_DIMENSIONS_PX.A4;
	const pageWidthPx = isLandscape ? dims.height : dims.width;
	const pageHeightPx = isLandscape ? dims.width : dims.height;

	const browser = await puppeteer.launch(launchOptions as any);
	try {
		const page = await browser.newPage();
		await page.setViewport({ width: pageWidthPx, height: pageHeightPx });
		await page.emulateMediaType("print");
		await page.setContent(content, { waitUntil: "load" });

		const sealTopPx: number | null = await page.evaluate(() => {
			const el = document.querySelector(
				"#inline-seal-wrapper",
			) as HTMLElement | null;
			if (!el) return null;
			return el.getBoundingClientRect().top;
		});

		const pdfBuffer = await page.pdf(pdfOptions);

		let inlineSealPageIndex: number | null = null;
		if (sealTopPx != null) {
			const marginTop = parseMarginPx(pdfOptions.margin?.top);
			const marginBottom = parseMarginPx(pdfOptions.margin?.bottom);
			const printableHeight = Math.max(
				1,
				pageHeightPx - marginTop - marginBottom,
			);
			inlineSealPageIndex = Math.max(
				0,
				Math.floor(sealTopPx / printableHeight),
			);
		}

		return { pdfBuffer, inlineSealPageIndex };
	} finally {
		await browser.close().catch(() => {});
	}
};

const getUrgentImageBase64 = (): string => {
	if (!urgentImageCache) {
		try {
			const urgentImagePath = join(
				process.cwd(),
				"dist/apps/server/record/src/assets/images/Urgent.png",
			);
			urgentImageCache = fs.readFileSync(urgentImagePath, "base64");
		} catch (error) {
			console.warn("Urgent image not found at expected path");
			urgentImageCache = "";
		}
	}
	return urgentImageCache;
};

export const generateRecordPdf = async (
	data: TRecordTemplateWithBase64,
	em: DataSource,
	fileUploadService: FileUploadService,
	options?: {
		format?: "A4" | "letter";
		landscape?: boolean;
		margin?: { top: number; left: number; right: number; bottom: number };
	},
	mainTemplateOverride?: string,
	renderOptions?: RecordPdfRenderOptions,
): Promise<Buffer> => {
	console.log(
		`[generateRecordPdf] Starting PDF generation for referenceNumber=${data.referenceNumber} unitId=${data.unitId}`,
	);
	console.log(
		`[generateRecordPdf] Language=${data.preferredLanguage} recordType=${data.recordType} isUrgent=${data.isUrgent} isDelegate=${data.isDelegate}`,
	);
	console.log(
		`[generateRecordPdf] Collaborators=${data.collaborators?.length ?? 0} signatures=${data.signatures?.length ?? 0} signatureWithNames=${data.signatureWithNames?.length ?? 0}`,
	);
	console.log(
		`[generateRecordPdf] Has seal=${!!data.seal} hasQr=${!!data.qrBase64} isWithTeamSignature=${data.isWithTeamSignature}`,
	);
	console.log(
		`[generateRecordPdf] Template override=${mainTemplateOverride != null && mainTemplateOverride !== "" ? "yes (custom HBS)" : "no (default html.hbs)"}`,
	);

	console.log(
		`[generateRecordPdf] Querying Template entity from DB (code=${data.templateCode ?? DEFAULT_LETTER_TEMPLATE_CODE})...`,
	);
	const templateCode = data.templateCode ?? DEFAULT_LETTER_TEMPLATE_CODE;
	const template = await loadTemplateByCode(em, templateCode);
	console.log(
		`[generateRecordPdf] Template found: id=${template?.id} settings count=${getTemplateSettings(template).length}`,
	);

	console.log(
		"[generateRecordPdf] Generating presigned URLs for template resources...",
	);

	if (!template) {
		throw new Error(`template_not_found:${templateCode}`);
	}

	const resolved = await resolveTemplateSettingsForRender({
		templateSettings: getTemplateSettings(template),
		unitId: data.unitId,
		fileUploadService,
		preferredLanguage: data.preferredLanguage,
		publishedConfig: renderOptions?.publishedConfig ?? null,
		useLiveConfig: renderOptions?.useLiveConfig,
		recordLayoutSnapshot:
			renderOptions?.recordLayoutSnapshot ?? data.layoutSnapshot ?? null,
		recordLayoutOverrides:
			renderOptions?.recordLayoutOverrides ?? data.layoutOverrides ?? null,
	});
	console.log(
		`[generateRecordPdf] Resolved template settings: ${Object.keys(resolved?.setting ?? {}).join(", ")}`,
	);
	console.log(
		`[generateRecordPdf] Presigned URLs generated: ${Object.keys(resolved?.resources ?? {}).length} resource(s)`,
	);

	const urgentImageBase64 = data.isUrgent ? getUrgentImageBase64() : "";
	if (data.isUrgent) {
		console.log(
			`[generateRecordPdf] Urgent flag set — urgent image loaded (${urgentImageBase64.length} base64 chars)`,
		);
	}

	const resolvedSetting = resolved?.setting ?? {};
	const configuredPageMargin = buildPageMargins(
		resolvedSetting,
		options?.margin,
	);

	const sections = buildLetterRenderViewModel({
		setting: resolvedSetting,
		labelStyles: resolved.labelStyles,
		translate: resolved.translate,
		translateAm: resolved.translateAm,
		translateEn: resolved.translateEn,
		pageMargin: configuredPageMargin,
		preferredLanguage: data.preferredLanguage === "en" ? "en" : "am",
	});

	const templateData = {
		title: data.referenceNumber,
		isWithTeamSignature: data.isWithTeamSignature,
		content: {
			body: data.content.body,
			subject: data.content.subject,
			date: data.content.date,
			to: data.content.to || [],
			prefix: data.content.prefix || "",
			suffix: data.content.suffix || "",
			internalCC: data.content.internalCC || [],
			externalCC: data.content.externalCC || [],
			prefixCC: data.content.prefixCC || "",
			suffixCC: data.content.suffixCC || "",
			sincerelyText: data.content.sincerelyText || "",
			from: data.content.from || [],
			recordTags: data.content.recordTags || [],
			forYourReferenceCC: data.content.forYourReferenceCC || [],
		},
		header: data.header,
		footer: data.footer,
		seal: data.seal || "",
		signatures: data.signatures || [],
		teeters: data.stamps || [],
		signatureWithNames: data.signatureWithNames || [],
		canRecordHaveCollaboratorsName:
			data.canRecordHaveCollaboratorsName ?? false,
		canRecordDateLabelHasLocalization:
			data.canRecordDateLabelHasLocalization ?? false,
		translateAm: resolved.translateAm,
		translateEn: resolved.translateEn,
		qrBase64: data.qrBase64 || "",
		urgentImageBase64,
		isDelegate: data.isDelegate || false,
		isPreview: data.isPreview || false,
		delegatorName: data.delegatorName || "",
		isUrgent: data.isUrgent || false,
		referenceNumber: data.referenceNumber || "",
		preferredLanguage: data.preferredLanguage,
		recordType: data.recordType,
		groupedReceivers: data.groupedReceivers || [],
		groupedCCReceivers: data.groupedCCReceivers || [],
		groupedForYourReferenceReceivers:
			data.groupedForYourReferenceReceivers || [],
		collaborators: data.collaborators || [],
		locale: data.preferredLanguage === "am" ? "am" : "en",
		options: {
			...options,
			margin: configuredPageMargin,
		},
		translate: resolved.translate,
		setting: resolvedSetting,
		sections,
		labelStyles: resolved.labelStyles,
		resources: resolved.resources,
		envWatermark: getEnvWatermarkForTemplate(),
		timesNewRomanFont: getFontDataUri("Times New Roman.ttf"),
		powerGeezFont: getFontDataUri("Power Geez Unicode 1.TTF"),
		senderInformation: data.senderInformation,
		unit: data.unit,
	};

	const printMargins = resolvePdfPrintMargins({
		pageMargin: configuredPageMargin,
		headerStyle: sections.header.style,
		footerStyle: sections.footer.style,
		hasQr: !!data.qrBase64,
	});
	const puppeteerMargin = toPuppeteerPdfMargin(printMargins.puppeteer);
	const pdfOptions = {
		format: options?.format || ("A4" as const),
		landscape: options?.landscape || false,
		displayHeaderFooter: true,
		margin: puppeteerMargin,
		headerTemplate: Handlebars.compile(header)(templateData),
		footerTemplate: Handlebars.compile(footer)(templateData),
	};
	console.log(
		`[generateRecordPdf] PDF options: format=${pdfOptions.format} landscape=${pdfOptions.landscape} margin=${JSON.stringify(pdfOptions.margin)}`,
	);

	const defaultTemplatePath = join(
		process.cwd(),
		"src/module/record/templates/record",
		"html.hbs",
	);
	let templatePath = defaultTemplatePath;
	let tempHbsPath: string | undefined;
	if (mainTemplateOverride != null && mainTemplateOverride !== "") {
		tempHbsPath = join(tmpdir(), `record-hbs-playground-${randomUUID()}.hbs`);
		await fs.promises.writeFile(tempHbsPath, mainTemplateOverride, "utf8");
		templatePath = tempHbsPath;
		console.log(
			`[generateRecordPdf] Custom template written to temp file: ${tempHbsPath}`,
		);
	} else {
		console.log(`[generateRecordPdf] Using default template: ${templatePath}`);
	}

	try {
		console.log(
			"[generateRecordPdf] Launching Puppeteer to render HTML and measure seal position...",
		);
		const { pdfBuffer, inlineSealPageIndex } =
			await renderRecordPdfWithSealLocation(
				templatePath,
				pdfOptions,
				templateData,
				buildPuppeteerLaunchOptions(),
			);
		console.log(
			`[generateRecordPdf] Puppeteer render complete — PDF buffer size=${pdfBuffer.length} bytes inlineSealPageIndex=${inlineSealPageIndex ?? "none"}`,
		);

		const shouldAddSignature =
			templateData.unit?.attachSignatureOnAttachment &&
			templateData.isWithTeamSignature &&
			templateData.collaborators.length > 0 &&
			templateData.signatureWithNames.length > 0;

		console.log(
			`[generateRecordPdf] Post-render checks: hasSeal=${!!templateData.seal} shouldAddSignature=${shouldAddSignature}`,
		);

		if (templateData.seal) {
			console.log(
				"[generateRecordPdf] Applying seal/QR overlay via pdf-lib (addSealAndQrToPagesExceptLast)...",
			);
			const finalBuffer = await addSealAndQrToPagesExceptLast(
				pdfBuffer,
				templateData.seal,
				inlineSealPageIndex,
			);
			console.log(
				`[generateRecordPdf] Seal/QR overlay applied — final PDF size=${finalBuffer.length} bytes`,
			);
			return Buffer.from(finalBuffer);
		}

		console.log(
			`[generateRecordPdf] No seal/signature overlay needed — returning raw PDF (${pdfBuffer.length} bytes)`,
		);
		return Buffer.from(pdfBuffer);
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		const stack = error instanceof Error ? error.stack : undefined;
		console.error(
			`[generateRecordPdf] Error generating PDF for referenceNumber=${data.referenceNumber}: ${message}`,
		);
		if (stack) console.error(stack);
		throw new Error(`failed_to_generate_pdf: ${message}`);
	} finally {
		if (tempHbsPath) {
			console.log(
				`[generateRecordPdf] Cleaning up temp HBS file: ${tempHbsPath}`,
			);
			await fs.promises.unlink(tempHbsPath).catch(() => {});
		}
		console.log(
			`[generateRecordPdf] Done — referenceNumber=${data.referenceNumber}`,
		);
	}
};

export const generateSampleRecordPdf = async (
	data?: TRecordTemplateWithBase64,
	setting?: Record<string, any>,
	resources?: Record<string, any>,
	sampleSettings?: Array<{
		code: string;
		value?: Record<string, unknown> | null;
		resourceId?: string | null;
	}>,
	sampleResources?: Array<{
		resourceId: string;
		fileInfo?: unknown;
		presigned?: string;
	}>,
	options?: {
		format?: "A4" | "letter";
		landscape?: boolean;
		margin?: { top: number; left: number; right: number; bottom: number };
	},
	fileUploadService?: FileUploadService,
	renderOptions?: {
		useLiveConfig?: boolean;
		publishedConfig?: TemplateConfigSnapshotPayload | null;
	},
): Promise<Buffer> => {
	const urgentImageBase64 = data?.isUrgent ? getUrgentImageBase64() : "";

	const settingsPayload =
		sampleSettings ??
		(renderOptions?.publishedConfig && renderOptions.useLiveConfig === false
			? Object.entries(renderOptions.publishedConfig.setting).map(
					([code, value]) => ({
						code,
						value: value as Record<string, unknown>,
						resourceId:
							renderOptions.publishedConfig?.resourceIdsByCode?.[code] ?? null,
					}),
				)
			: []);

	const resourcesPayload =
		sampleResources ??
		(resources
			? Object.entries(resources).map(([resourceId, fileInfo]) => ({
					resourceId,
					fileInfo,
				}))
			: []);

	const resolved = await resolveTemplateSettingsFromSamplePayload({
		settings: settingsPayload,
		resources: resourcesPayload,
		fileUploadService,
		preferredLanguage: data?.preferredLanguage,
	});
	const resolvedSetting = resolved?.setting ?? {};
	const resolvedResources = resolved?.resources ?? {};
	const resolvedLabelStyles = resolved?.labelStyles;
	const resolvedTranslate = resolved?.translate;
	const resolvedTranslateAm = resolved?.translateAm;
	const resolvedTranslateEn = resolved?.translateEn;

	const configuredPageMargin = buildPageMargins(
		resolvedSetting,
		options?.margin,
	);

	const sections = buildLetterRenderViewModel({
		setting: resolvedSetting,
		labelStyles: resolvedLabelStyles,
		translate: resolvedTranslate,
		translateAm: resolvedTranslateAm,
		translateEn: resolvedTranslateEn,
		pageMargin: configuredPageMargin,
		preferredLanguage: data.preferredLanguage === "en" ? "en" : "am",
	});

	const templateData = {
		title: data?.referenceNumber || "Record Document",
		content: {
			body: data?.content.body,
			subject: data?.content.subject,
			date: data?.content.date,
			to: data?.content.to || [],
			prefix: data?.content.prefix || "",
			suffix: data?.content.suffix || "",
			internalCC: data?.content.internalCC || [],
			externalCC: data?.content.externalCC || [],
			prefixCC: data?.content.prefixCC || "",
			suffixCC: data?.content.suffixCC || "",
			sincerelyText: data?.content.sincerelyText || "",
			from: data?.content.from || [],
			recordTags: data?.content.recordTags || [],
			forYourReferenceCC: data?.content.forYourReferenceCC || [],
		},
		header: data?.header,
		footer: data?.footer,
		seal: data?.seal || "",
		signatures: data?.signatures || [],
		teeters: data?.stamps || [],
		signatureWithNames: data?.signatureWithNames || [],
		canRecordHaveCollaboratorsName:
			data?.canRecordHaveCollaboratorsName ?? false,
		canRecordDateLabelHasLocalization:
			data?.canRecordDateLabelHasLocalization ?? false,
		translateAm: resolvedTranslateAm,
		translateEn: resolvedTranslateEn,
		qrBase64: data?.qrBase64 || "",
		urgentImageBase64,
		isDelegate: data?.isDelegate || false,
		delegatorName: data?.delegatorName || "",
		isUrgent: data?.isUrgent || false,
		isPreview: data?.isPreview ?? true,
		referenceNumber: data?.referenceNumber || "",
		preferredLanguage: data?.preferredLanguage,
		recordType: data?.recordType,
		groupedReceivers: data?.groupedReceivers || [],
		groupedCCReceivers: data?.groupedCCReceivers || [],
		groupedForYourReferenceReceivers:
			data?.groupedForYourReferenceReceivers || [],
		collaborators: data?.collaborators || [],
		locale: data?.preferredLanguage === "am" ? "am" : "en",
		options: {
			...options,
			margin: configuredPageMargin,
		},
		translate: resolvedTranslate,
		setting: resolvedSetting,
		sections,
		labelStyles: resolvedLabelStyles,
		resources: resolvedResources,
		envWatermark: getEnvWatermarkForTemplate(),
		timesNewRomanFont: getFontDataUri("Times New Roman.ttf"),
		powerGeezFont: getFontDataUri("Power Geez Unicode 1.TTF"),
		senderInformation: data?.senderInformation,
	};
	const printMargins = resolvePdfPrintMargins({
		pageMargin: configuredPageMargin,
		headerStyle: sections.header.style,
		footerStyle: sections.footer.style,
		hasQr: !!data?.qrBase64,
	});
	const puppeteerMargin = toPuppeteerPdfMargin(printMargins.puppeteer);
	const pdfOptions = {
		format: options?.format || ("A4" as const),
		landscape: options?.landscape || false,
		displayHeaderFooter: true,
		margin: puppeteerMargin,
		headerTemplate: Handlebars.compile(header)(templateData),
		footerTemplate: Handlebars.compile(footer)(templateData),
	};

	const templatePath = join(
		process.cwd(),
		"src/module/record/templates/record",
		"html.hbs",
	);

	try {
		const { pdfBuffer, inlineSealPageIndex } =
			await renderRecordPdfWithSealLocation(
				templatePath,
				pdfOptions,
				templateData,
				buildPuppeteerLaunchOptions(),
			);
		if (templateData.seal) {
			const finalBuffer = await addSealAndQrToPagesExceptLast(
				pdfBuffer,
				templateData.seal,
				inlineSealPageIndex,
			);
			return Buffer.from(finalBuffer);
		}
		return Buffer.from(pdfBuffer);
	} catch (error: any) {
		console.error("Error generating PDF:", error);
		throw new Error(`failed_to_generate_pdf: ${error.message}`);
	}
};
