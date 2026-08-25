import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { DmsErrors } from "src/util/dms-errors";
import { OcrService } from "../services/ocr.service";
import { OcrController } from "./ocr.controller";

// PNG magic bytes: 89 50 4E 47
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
// PDF magic bytes: 25 50 44 46
const PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]);

function makeFile(buf: Buffer): Express.Multer.File {
	return {
		buffer: buf,
		originalname: "test",
		mimetype: "application/octet-stream",
	} as unknown as Express.Multer.File;
}

const mockExtractFullResult = {
	text: "extracted content",
	pages: [
		{
			text: "extracted content",
			words: [
				{
					text: "extracted",
					confidence: 90,
					bbox: { x0: 0, y0: 0, x1: 10, y1: 10 },
				},
				{
					text: "content",
					confidence: 88,
					bbox: { x0: 12, y0: 0, x1: 22, y1: 10 },
				},
			],
			imageBuffer: null,
		},
	],
};

const mockOcrService = {
	extractFull: jest.fn(),
	isAllowedMimeType: jest.fn(
		(mime: string) => mime === "image/png" || mime === "application/pdf",
	),
};

describe("OcrController", () => {
	let controller: OcrController;

	beforeEach(async () => {
		jest.clearAllMocks();

		const module: TestingModule = await Test.createTestingModule({
			controllers: [OcrController],
			providers: [{ provide: OcrService, useValue: mockOcrService }],
		}).compile();

		controller = module.get<OcrController>(OcrController);
	});

	describe("extractText", () => {
		it("throws BadRequestException with FILE_REQUIRED when no file is uploaded", async () => {
			await expect(
				controller.extractText(undefined as unknown as Express.Multer.File),
			).rejects.toThrow(BadRequestException);
			await expect(
				controller.extractText(undefined as unknown as Express.Multer.File),
			).rejects.toThrow(DmsErrors.FILE_REQUIRED);
		});

		it("throws BadRequestException with UNSUPPORTED_FILE_TYPE for unrecognized magic bytes", async () => {
			const file = makeFile(Buffer.from("not a real file"));

			await expect(controller.extractText(file)).rejects.toThrow(
				BadRequestException,
			);
			await expect(controller.extractText(file)).rejects.toThrow(
				DmsErrors.UNSUPPORTED_FILE_TYPE,
			);
		});

		it("calls OcrService.extractFull and returns the full response shape for a PNG", async () => {
			mockOcrService.extractFull.mockResolvedValue(mockExtractFullResult);
			const file = makeFile(PNG_MAGIC);

			const result = await controller.extractText(file);

			expect(mockOcrService.extractFull).toHaveBeenCalledWith(
				PNG_MAGIC,
				"image/png",
				{ lang: "eng+amh" },
			);
			expect(result).toMatchObject({
				text: "extracted content",
				language: "eng+amh",
				wordCount: 2,
				charCount: "extracted content".length,
				pageCount: 1,
			});
			expect(typeof result.durationMs).toBe("number");
		});

		it("calls OcrService.extractFull for a PDF", async () => {
			mockOcrService.extractFull.mockResolvedValue({
				text: "pdf text",
				pages: [{ text: "pdf text", words: [], imageBuffer: null }],
			});
			const file = makeFile(PDF_MAGIC);

			const result = await controller.extractText(file);

			expect(mockOcrService.extractFull).toHaveBeenCalledWith(
				PDF_MAGIC,
				"application/pdf",
				{ lang: "eng+amh" },
			);
			expect(result.text).toBe("pdf text");
			expect(result.pageCount).toBe(1);
			expect(result.wordCount).toBe(0);
		});

		it("accepts a custom language query param and echoes it in the response", async () => {
			mockOcrService.extractFull.mockResolvedValue(mockExtractFullResult);

			const result = await controller.extractText(makeFile(PNG_MAGIC), "amh");

			expect(result.language).toBe("amh");
		});
	});
});
