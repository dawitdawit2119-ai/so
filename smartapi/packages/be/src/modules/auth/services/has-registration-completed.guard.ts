import {
	Injectable,
	CanActivate,
	ExecutionContext,
	ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { TCurrentUser } from "../types/current-user.type";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";

@Injectable()
export class HasUserRegistrationCompletedGuard implements CanActivate {
	constructor(private reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const request = context.switchToHttp().getRequest();
		const user: TCurrentUser = request.user;

		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (isPublic) {
			return true;
		}

		if (!user || !user.hasFinishedRegistration) {
			throw new ForbiddenException("user_has_not_completed_registration");
		}

		return true;
	}
}
