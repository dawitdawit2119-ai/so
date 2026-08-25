import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ServiceRequestDto } from "../dtos/request/service.dto";
import { ServiceCategory } from "@/so/entities/performance/service/service-category.entity";
import { ServiceCategoryService } from "../services/service-category.service";
import { ServiceCategoryRequestDto } from "../dtos/request/service-category.dto";
import { ServiceCategoryResponseDto } from "../dtos/response/service-category.dto";

const options: TEntityCrudOptions = {
	createDto: ServiceCategoryRequestDto,
	updateDto: ServiceCategoryRequestDto,
	responseDto: ServiceCategoryResponseDto,
};

@Controller("service-categories")
@ApiTags("Service Categories")
@ApiBearerAuth()
export class ServiceCategoryController extends TExtraCrudController<ServiceCategory>(
	options,
) {
	constructor(protected readonly serviceService: ServiceCategoryService) {
		super(serviceService);
	}
}
