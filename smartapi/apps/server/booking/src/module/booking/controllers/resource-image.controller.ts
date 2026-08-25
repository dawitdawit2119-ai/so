import { ResourceImage } from "@/so/entities/booking/resource-image.entity";
import {
	FileCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/file-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ResourceImageService } from "../services/resource-image.service";
import { ResourceImageDto } from "../dtos/resource-image.dto";

const options: TEntityCrudOptions = {
	createDto: ResourceImageDto,
};

@Controller("resource-images")
@ApiTags("Booking: Resource Images")
@ApiBearerAuth()
export class ResourceImageController extends FileCrudController<ResourceImage>(
	options,
) {
	constructor(protected readonly resourceImageService: ResourceImageService) {
		super(resourceImageService);
	}
}
