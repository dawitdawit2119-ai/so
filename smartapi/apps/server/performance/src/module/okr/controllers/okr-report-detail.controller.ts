import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { OkrReportDetailService } from "../services/okr-report-detail.service";
import { OkrReportDetail } from "@/so/entities/performance/okr/okr-report-detail.entity";
import { OkrReportDetailRequestDto } from "../dtos/request/okr-report-detail.dto";
import { OkrReportDetailResponseDto } from "../dtos/response/okr-report-detail.dto";

const options: TEntityCrudOptions = {
	createDto: OkrReportDetailRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_OKR_REPORT],
	updateDto: OkrReportDetailRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_OKR_REPORT],
	deletePermission: [EPerformancePermissionKey.DELETE_OKR_REPORT],
	responseDto: OkrReportDetailResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_OKR_REPORT],
	findAllPermission: [EPerformancePermissionKey.VIEW_OKR_REPORT],
};

@Controller("okr-report-details")
@ApiTags("OKR: OKR Report Details")
@ApiBearerAuth()
export class OkrReportDetailController extends TExtraCrudController<OkrReportDetail>(
	options,
) {
	constructor(private readonly okrReportDetailService: OkrReportDetailService) {
		super(okrReportDetailService);
	}
}
