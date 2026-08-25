import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor,
} from "@nestjs/common";
import { catchError, map, Observable } from "rxjs";
import { Ctx, RmqContext } from "@nestjs/microservices";

@Injectable()
export class EventAcknowledgmentInterceptor implements NestInterceptor {
	intercept(context: ExecutionContext, next: CallHandler): any {
		const rmqContext = context.switchToRpc().getContext<RmqContext>();

		const channel = rmqContext.getChannelRef();
		const originalMsg = rmqContext.getMessage();
		return next.handle().pipe(
			map((data) => {
				channel.ack(originalMsg);
				return data;
			}),
			catchError((error) => {
				channel.nack(originalMsg, false, false);
				throw error;
			}),
		);
	}
}
