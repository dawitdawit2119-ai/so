import {
	createParamDecorator,
	ExecutionContext,
	UnauthorizedException,
} from "@nestjs/common";
import {
	DELEGATOR_POSITION_ID,
	CURRENT_PROJECT_ID,
	CURRENT_POSITION_ID,
} from "../,./../../../utils/constants/tenant.constant";
import { TCurrentTokenUser, TCurrentUser } from "../types/current-user.type";

export const CurrentUser = createParamDecorator(
	(data: unknown, ctx: ExecutionContext): TCurrentUser => {
		const request = ctx.switchToHttp().getRequest();

		return request.user;
	},
);
