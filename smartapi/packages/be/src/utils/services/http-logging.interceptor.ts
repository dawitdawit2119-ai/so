import {
	CallHandler,
	ExecutionContext,
	Injectable,
	Logger,
	NestInterceptor,
} from "@nestjs/common";
import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { formatOutboundTarget } from "./exception-handler.service";

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
	private readonly logger = new Logger("HttpLogger");

	intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
		const request = context.switchToHttp().getRequest<Request>();
		const response = context.switchToHttp().getResponse<Response>();

		const requestId =
			(request.headers["x-request-id"] as string) || randomUUID();
		const method = request.method;
		const url = request.url;
		const ip = request.ip;
		const userAgent = request.headers["user-agent"];
		const userId = (request as any).user?.id;

		const startTime = Date.now();

		this.logger.log(
			`--> START ${method} ${url} | requestId=${requestId} userId=${userId} ip=${ip} userAgent=${userAgent}`,
		);

		return next.handle().pipe(
			tap({
				next: () => {
					const durationMs = Date.now() - startTime;
					const statusCode = response.statusCode;

					this.logger.log(
						`<-- END ${method} ${url} ${statusCode} ${durationMs}ms | requestId=${requestId} userId=${userId}`,
					);
				},
				error: (error) => {
					const durationMs = Date.now() - startTime;
					const statusCode = response.statusCode || 500;
					const outboundUrl = formatOutboundTarget(error);

					this.logger.error(
						`<-- END ${method} ${url} ${statusCode} ${durationMs}ms | requestId=${requestId} userId=${userId} error=${error.message}${outboundUrl ? ` outboundUrl=${outboundUrl}` : ""}`,
					);
				},
			}),
		);
	}
}
