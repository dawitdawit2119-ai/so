import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { TENANT_ID } from "../../../utils/constants/tenant.constant";
import { TCurrentTokenUser } from "../types/current-user.type";

export const CurrentTenant = createParamDecorator(
	(data: unknown, ctx: ExecutionContext): string => {
		const request = ctx.switchToHttp().getRequest();

		const user: TCurrentTokenUser = request.user;

		// const unitId = request.headers[CURRENT_UNIT_ID] as string;
		const tenantId = request.headers[TENANT_ID] as string;

		if (!tenantId) {
			throw new Error("tenant_id_not_provided");
		}

		return tenantId;
	},
);

export const OptionalCurrentTenant = createParamDecorator(
	(data: unknown, ctx: ExecutionContext): string => {
		const request = ctx.switchToHttp().getRequest();

		const user: TCurrentTokenUser = request.user;

		// const unitId = request.headers[CURRENT_UNIT_ID] as string;
		const tenantId = request.headers[TENANT_ID] as string;

		return tenantId;
	},
);
