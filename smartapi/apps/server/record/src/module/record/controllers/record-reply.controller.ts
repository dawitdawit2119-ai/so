import { Body, Controller, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { RecordReplyService } from "../services/record-reply.service";
import {
	CreateRecordReplyDto,
	UpdateRecordReplyDto,
} from "../dtos/record-reply.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { RecordReply } from "@/so/entities/record/record/record-reply.entity";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordReply" },
	createDto: CreateRecordReplyDto,
	updateDto: UpdateRecordReplyDto,
};

@Controller("record-replies")
@ApiTags("Record Reply")
@ApiBearerAuth()
export class RecordReplyController extends TExtraCrudController<RecordReply>(
	options,
) {
	constructor(protected readonly recordReplyService: RecordReplyService) {
		super(recordReplyService);
	}

	@Post("upload-keys")
	@ApiBody({ type: MinioFileOptions })
	async getUploadKey(@Body() body: MinioFileOptions) {
		return this.recordReplyService.getUploadKey(body);
	}
}
