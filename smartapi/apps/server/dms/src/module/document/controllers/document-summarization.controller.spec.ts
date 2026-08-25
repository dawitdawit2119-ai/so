import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { DmsErrors } from "src/util/dms-errors";
import { DocumentSummarizationService } from "../services/summarization.service";
import { DocumentSummarizationController } from "./document-summarization.controller";

const mockSummarizationService = {
	summarize: jest.fn(),
	summarizeDocument: jest.fn(),
};

describe("DocumentSummarizationController", () => {
	let controller: DocumentSummarizationController;

	beforeEach(async () => {
		jest.clearAllMocks();

		const module: TestingModule = await Test.createTestingModule({
			controllers: [DocumentSummarizationController],
			providers: [
				{
					provide: DocumentSummarizationService,
					useValue: mockSummarizationService,
				},
			],
		}).compile();

		controller = module.get<DocumentSummarizationController>(
			DocumentSummarizationController,
		);
	});

	describe("summarize", () => {
		it("throws BadRequestException with TEXT_REQUIRED when text is empty string", async () => {
			await expect(controller.summarize("")).rejects.toThrow(
				BadRequestException,
			);
			await expect(controller.summarize("")).rejects.toThrow(
				DmsErrors.TEXT_REQUIRED,
			);
		});

		it("throws BadRequestException with TEXT_REQUIRED when text is undefined", async () => {
			await expect(
				controller.summarize(undefined as unknown as string),
			).rejects.toThrow(BadRequestException);
			await expect(
				controller.summarize(undefined as unknown as string),
			).rejects.toThrow(DmsErrors.TEXT_REQUIRED);
		});

		it("calls the summarization service and returns the summary", async () => {
			mockSummarizationService.summarize.mockResolvedValue(
				"This is a summary.",
			);

			const result = await controller.summarize("Long text to summarize...");

			expect(mockSummarizationService.summarize).toHaveBeenCalledWith(
				"Long text to summarize...",
			);
			expect(result).toEqual({ summary: "This is a summary." });
		});
	});
});
