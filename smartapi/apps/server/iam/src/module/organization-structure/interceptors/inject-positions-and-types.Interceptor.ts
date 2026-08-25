import {
	Injectable,
	NestInterceptor,
	ExecutionContext,
	CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { PositionTypeService } from "../services/position-type.service";

@Injectable()
export class InjectPositionsAndTypesInterceptor implements NestInterceptor {
	constructor(private readonly positionTypeService: PositionTypeService) {}

	async intercept(
		context: ExecutionContext,
		next: CallHandler<any>,
	): Promise<Observable<any>> {
		const ctx = context.switchToHttp();
		const request = ctx.getRequest();

		if (request.body?.positions) {
			const positionTypes = await this.positionTypeService.findAllCommonAndUnit(
				request.body.unitId,
				undefined,
			);
			const positionKeys = positionTypes.items.map((pt) =>
				pt.key.toLowerCase().trim(),
			);

			const positionTitles = (request.body.positions ?? []).map((p) =>
				p.Position?.toLowerCase().trim(),
			);
			request.body.users = (request.body.users ?? []).map((u) => ({
				...u,
				__positions: positionTitles,
			}));

			request.body.positions = (request.body.positions ?? []).map((p) => ({
				...p,
				__positionTypes: positionKeys,
			}));
		}

		return next.handle();
	}
}
