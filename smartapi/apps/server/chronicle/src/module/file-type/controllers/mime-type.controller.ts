import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { MimeType } from "@/so/entities/shared/mime-type.entity";
import { CreateMimeTypeDto, UpdateMimeTypeDto } from "../dtos/mime-type.dto";
import { MimeTypeService } from "../services/mime-type.service";
import { EChroniclePermissionKey } from "@/so/utils/enums/chronicle/chronicle.permission.enum";

const options: TEntityCrudOptions = {
	createDto: CreateMimeTypeDto,
	updateDto: UpdateMimeTypeDto,
	createPermission: [EChroniclePermissionKey.CREATE_MIME_TYPE],
	updatePermission: [EChroniclePermissionKey.UPDATE_MIME_TYPE],
	deletePermission: [EChroniclePermissionKey.DELETE_MIME_TYPE],
};

@Controller({ path: "mime-types", version: "1" })
@ApiTags("FileType: Mime Type")
@ApiBearerAuth()
export class MimeTypeController extends TExtraCrudController<MimeType>(
	options,
) {
	constructor(protected readonly mimeTypeService: MimeTypeService) {
		super(mimeTypeService);
	}
}
