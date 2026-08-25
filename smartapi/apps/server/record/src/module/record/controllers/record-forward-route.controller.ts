import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	TExtraCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { RecordForwardRoute } from "@/so/entities/record/record/record-forward-route.entity";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { RecordForwardRouteService } from "../services/record-forward-route.service";
import {
	CreateRecordForwardRouteDto,
	UpdateRecordForwardRouteDto,
} from "../dtos/record-forward-route.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordForwardRoute" },
	createDto: CreateRecordForwardRouteDto,
	updateDto: UpdateRecordForwardRouteDto,
	createPermission: [EPermissionKey.CAN_MANAGE_RECORD_FORWARD_ROUTE],
	updatePermission: [EPermissionKey.CAN_MANAGE_RECORD_FORWARD_ROUTE],
	deletePermission: [EPermissionKey.CAN_MANAGE_RECORD_FORWARD_ROUTE],
};

@Controller("record-forward-routes")
@ApiTags("Record Forward Routes")
@ApiBearerAuth()
export class RecordForwardRouteController extends TExtraCrudController<RecordForwardRoute>(
	options,
) {
	constructor(
		protected readonly recordForwardRouteService: RecordForwardRouteService,
	) {
		super(recordForwardRouteService);
	}
}
