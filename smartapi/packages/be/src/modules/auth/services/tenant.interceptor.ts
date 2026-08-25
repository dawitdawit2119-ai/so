import {
	BadRequestException,
	CallHandler,
	CanActivate,
	ExecutionContext,
	Injectable,
	NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import {
	ORGANIZATION_TENANT_KEY_LABEL,
	CURRENT_UNIT_ID,
} from "../../../utils/constants/tenant.constant";
import { DataSource } from "typeorm";

@Injectable()
export class OrganizationTenantInterceptor implements NestInterceptor {
	constructor(private readonly dataSource: DataSource) {}

	async intercept(
		context: ExecutionContext,
		next: CallHandler<any>,
	): Promise<Observable<any>> {
		const request = context.switchToHttp().getRequest();
		const tenant = request.headers[ORGANIZATION_TENANT_KEY_LABEL];
		const unitId = request.headers[CURRENT_UNIT_ID];

		if (!tenant) {
			throw new BadRequestException("organization_tenant_id_not_found");
		}

		const [organization, unit] = await Promise.all([
			this.dataSource.getRepository("organizations").findOne({
				where: { key: tenant },
				select: { id: true, key: true },
			}),
			this.dataSource.getRepository("units").findOne({
				where: { id: unitId },
				select: { id: true, key: true },
			}),
		]);

		if (!organization) {
			throw new BadRequestException("organization_tenant_not_found");
		}

		request.tenant = {
			id: organization.id,
			key: organization.key,
			unitId: unit?.id,
		};

		return next.handle();
	}
}
