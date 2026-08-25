import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Req,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordAttachmentService } from "../services/record-attachment.service";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { RecordAttachmentDto } from "../dtos/record-attachement.dtp";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { getRefererDomain } from "@/so/utils/services/domain";
import { Request } from "express";

const options: TEntityCrudOptions = {
	createDto: RecordAttachmentDto,
};

@Controller("record-attachments")
@ApiTags("Record Attachments")
@ApiBearerAuth()
export class RecordAttachmentController extends FileCrudController<RecordAttachment>(
	options,
) {
	constructor(
		protected readonly recordAttachmentService: RecordAttachmentService,
	) {
		super(recordAttachmentService);
	}

	@Get("sealed/:id")
	@UseGuards(PermissionGuard(options?.findPermission))
	async findSealed(@Param() idParamDto: IdParamDto, @Req() req: Request) {
		return await this.recordAttachmentService.findSealedOne(
			idParamDto.id,
			getRefererDomain(req),
		);
	}

	@Post("get-multiple-attachments-upload-key")
	@ApiBody({ type: MinioFileOptions, isArray: true })
	async getMultipleAttachmentsUploadKey(@Body() body: MinioFileOptions[]) {
		return await this.recordAttachmentService.getMultipleAttachmentsUploadKey(
			body,
		);
	}
}
