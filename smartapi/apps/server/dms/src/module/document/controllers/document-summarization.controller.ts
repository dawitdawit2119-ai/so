import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Param,
	Post,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
} from "@nestjs/swagger";
import { DmsErrors } from "src/util/dms-errors";
import { DocumentSummarizationService } from "../services/summarization.service";

@Controller({ path: "documents", version: "1" })
@ApiBearerAuth()
@ApiTags("Document Summarization")
export class DocumentSummarizationController {
	constructor(
		private readonly summarizationService: DocumentSummarizationService,
	) {}

	@Post("summarize")
	@ApiOperation({ summary: "Summarize a block of text using AI (public)" })
	@ApiBody({
		schema: {
			type: "object",
			properties: {
				text: { type: "string", description: "Text to summarize" },
			},
			required: ["text"],
		},
	})
	@ApiOkResponse({ schema: { properties: { summary: { type: "string" } } } })
	@IsPublic()
	async summarize(@Body("text") text: string): Promise<{ summary: string }> {
		if (!text) {
			throw new BadRequestException(DmsErrors.TEXT_REQUIRED);
		}
		const summary = await this.summarizationService.summarize(text);
		return { summary };
	}

	@Get("summarize/:documentId")
	@ApiOperation({
		summary: "Summarize the content of a stored document by its ID",
	})
	@ApiParam({ name: "documentId", description: "Document ID to summarize" })
	@ApiOkResponse({ schema: { properties: { summary: { type: "string" } } } })
	async getContent(
		@Param("documentId") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.summarizationService.summarizeDocument(id, user);
	}
}
