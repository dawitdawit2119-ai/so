import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { MetabaseDashboardParameter } from "@/so/entities/chronicle/metabase/metabase-dashboard-parameter.entity";
import { MetabaseDashboardParameterService } from "../services/metabase-dashboard-parameter.service";
import {
	CreateMetabaseDashboardParameterDto,
	UpdateMetabaseDashboardParameterDto,
} from "../dtos/metabase-dashboard-paramter.dto";

const options: TEntityCrudOptions = {
	createDto: CreateMetabaseDashboardParameterDto,
	updateDto: UpdateMetabaseDashboardParameterDto,
};

@Controller({ path: "metabase-dashboard_parameters", version: "1" })
@ApiTags("Metabase: Dashboard Parameter")
@ApiBearerAuth()
export class MetabaseDashboardParameterController extends TExtraCrudController<MetabaseDashboardParameter>(
	options,
) {
	constructor(
		protected readonly metabaseDashboardParameterService: MetabaseDashboardParameterService,
	) {
		super(metabaseDashboardParameterService);
	}
}
