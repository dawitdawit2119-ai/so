import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { MetabaseDashboard } from "@/so/entities/chronicle/metabase/metabase-dashboard.entity";
import { MetabaseDashboardRepository } from "../repositories/metabase-dashboard.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	GetMetabaseDashboardIframeUrlDto,
	MetabaseDashboardParamsDto,
} from "../dtos/metabase-dashboard.dto";
import { checkUserPermission } from "@/so/modules/auth/services/permission.guard";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
const jwt = require("jsonwebtoken");

@Injectable()
export class MetabaseDashboardService extends TEntityCrudService<MetabaseDashboard> {
	METABASE_SITE_URL = process.env.METABASE_SITE_URL;
	METABASE_SECRET_KEY = process.env.METABASE_SECRET_KEY;
	constructor(
		private readonly metabaseDashboardRepository: MetabaseDashboardRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(metabaseDashboardRepository, rmsRMQClient);
	}

	async getDashboardIframeUrl(
		id: string,
		itemData: GetMetabaseDashboardIframeUrlDto,
		user: TCurrentUser,
	) {
		const metabaseDashboard =
			await this.metabaseDashboardRepository.findOne(id);
		if (metabaseDashboard.permissionId) {
			checkUserPermission(user, [metabaseDashboard.permissionId]);
		}
		const employeePositionId = user.employee.position.employeePositionId;
		const employeeId = user.employee.id;
		const userId = user.id;
		const positionId = user.employee.position.id;
		const unitId = user.employee.unitId;

		const payload = {
			resource: { dashboard: metabaseDashboard.metabaseDashboardNumber },
			params: {
				...itemData.params,
				employee_position: [employeePositionId],
				employee: [employeeId],
				user: [userId],
				position: [positionId],
				unit: [unitId],
			},
			exp: Math.round(Date.now() / 1000) + 10 * 60,
		};
		const token = jwt.sign(payload, this.METABASE_SECRET_KEY);

		const iframeUrl = `${this.METABASE_SITE_URL}/embed/dashboard/${token}#bordered=true&titled=true`;
		return { iframeUrl };
	}

	async findAllPermittedDashboard(
		query: MetabaseDashboardParamsDto,
		user?: TCurrentUser,
	) {
		const permissions = user.employee.position.permissions.map(
			(permission) => permission.id,
		);
		return await this.metabaseDashboardRepository.findAllPermitedDashboard(
			query,
			permissions,
		);
	}

	async findDashboardByKey(
		key: string,
		query: MetabaseDashboardParamsDto,
		user?: TCurrentUser,
	) {
		const metabaseDashboard =
			await this.metabaseDashboardRepository.findOneByKey(key, query);
		if (metabaseDashboard.permissionId) {
			checkUserPermission(user, [metabaseDashboard.permissionId]);
		}
		return metabaseDashboard;
	}
}
