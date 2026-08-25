import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { FileType } from "@/so/entities/shared/file-type.entity";
import { CreateFileTypeDto, UpdateFileTypeDto } from "../dtos/file-type.dto";
import { FileTypeService } from "../services/file-type.service";
import { EChroniclePermissionKey } from "@/so/utils/enums/chronicle/chronicle.permission.enum";

const options: TEntityCrudOptions = {
	createDto: CreateFileTypeDto,
	updateDto: UpdateFileTypeDto,
	createPermission: [EChroniclePermissionKey.CREATE_FILE_TYPE],
	updatePermission: [EChroniclePermissionKey.UPDATE_FILE_TYPE],
	deletePermission: [EChroniclePermissionKey.DELETE_FILE_TYPE],
};

@Controller({ path: "file-types", version: "1" })
@ApiTags("FileType: File Type")
@ApiBearerAuth()
export class FileTypeController extends TEntityCrudController<FileType>(
	options,
) {
	constructor(protected readonly fileTypeService: FileTypeService) {
		super(fileTypeService);
	}
}
