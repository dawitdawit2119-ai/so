import {
	CanActivate,
	ExecutionContext,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { API_KEY as APIKEY } from "../../../utils/constants/tenant.constant";

export function ApiKeyGuard(CUSTOM_API_KEY?: string) {
	@Injectable()
	class ApiKeyGuardMixin implements CanActivate {
		public readonly expected = CUSTOM_API_KEY
			? process.env[CUSTOM_API_KEY]
			: (process.env.API_KEY ?? "vBDuV2RbsPm6ExJ");

		async canActivate(context: ExecutionContext): Promise<boolean> {
			const request = context.switchToHttp().getRequest();
			const raw = request.headers[APIKEY];
			const apiKey = Array.isArray(raw) ? raw[0] : raw;

			if (!apiKey) {
				throw new UnauthorizedException("api_key_not_provided");
			}

			if (apiKey !== this.expected) {
				throw new UnauthorizedException("invalid_api_key");
			}

			return true;
		}
	}

	return ApiKeyGuardMixin;
}
