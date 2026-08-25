import {
	CallHandler,
	ExecutionContext,
	Inject,
	Injectable,
	NestInterceptor,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { catchError, finalize, map, Observable } from "rxjs";
import { ClientProxy } from "@nestjs/microservices";
import { randomUUID } from "crypto";
import { AUDIT_RMQ_EVENT } from "./event-audit.decorator";
import { IGNORE_AUDIT_LOGGER } from "./ignore-logger.decorator";
import { TActivityAuditOptions } from "./activity-audit.decorator";
import {
	ApproveTransactionPayload,
	CreateAuditLogDto,
	CreateActivityAuditDto,
} from "../mezgeb.dto";
import {
	ActivityAuditKey,
	ClientLoggerInterceptorKey,
	CommitRequestAudit,
	CreateActivityAudit,
	EAuditLogRequestMethod,
	RegisterRequestAudit,
	RollbackRequestAudit,
} from "../mezgeb.enum";
import { RequestContextService } from "./request-context.service";

@Injectable()
export class ClientLoggerInterceptor implements NestInterceptor {
	constructor(
		private reflector: Reflector,
		@Inject(ClientLoggerInterceptorKey)
		private readonly rmsRMQClient: ClientProxy,
		private readonly requestContext: RequestContextService,
	) {}

	intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
		if (
			context.getType() !== "http" &&
			!this.reflector.getAllAndOverride<boolean>(AUDIT_RMQ_EVENT, [
				context.getHandler(),
				context.getClass(),
			])
		)
			return next.handle();

		const auditRmqEvent = this.reflector.getAllAndOverride<boolean>(
			AUDIT_RMQ_EVENT,
			[context.getHandler(), context.getClass()],
		);

		const isAuditIgnored = this.reflector.getAllAndOverride<boolean>(
			IGNORE_AUDIT_LOGGER,
			[context.getHandler(), context.getClass()],
		);

		const activityMeta =
			this.reflector.getAllAndOverride<TActivityAuditOptions>(
				ActivityAuditKey,
				[context.getHandler(), context.getClass()],
			);

		if (isAuditIgnored) return next.handle();

		const skipRequestAudit =
			!auditRmqEvent &&
			context.switchToHttp().getRequest().method === EAuditLogRequestMethod.GET;
		if (skipRequestAudit) return next.handle();

		const requestId: string = randomUUID();
		const startTime = Date.now();

		return new Observable((observer) => {
			this.requestContext.run(
				() => {
					const req = context.switchToHttp().getRequest();
					if (!skipRequestAudit) {
						if (auditRmqEvent)
							this.handleEventAuditInitiation(context, requestId);
						else this.handleRequestAuditInitiation(context, requestId, req);
					}

					next
						.handle()
						.pipe(
							map((resp) => {
								if (!skipRequestAudit) {
									const { statusCode } = context.switchToHttp().getResponse();
									this.handleTransaction(
										"Commit",
										statusCode,
										requestId,
										startTime,
									);
								}
								if (activityMeta) {
									this.handleActivityAudit(
										context,
										req,
										resp,
										activityMeta,
										"Success",
										undefined,
										requestId,
									);
								}
								return resp;
							}),
							catchError((error) => {
								if (!skipRequestAudit) {
									const statusCode = error.status ?? error.code;
									this.handleTransaction(
										"Rollback",
										statusCode,
										requestId,
										startTime,
										error?.message,
									);
								}
								if (activityMeta) {
									this.handleActivityAudit(
										context,
										req,
										undefined,
										activityMeta,
										"Failure",
										error?.message,
										requestId,
									);
								}
								throw error;
							}),
							finalize(() => {
								this.requestContext.set("user", null);
								this.requestContext.set("requestId", null);
							}),
						)
						.subscribe(observer);
				},
				{ requestId },
			);
		});
	}

	private handleRequestAuditInitiation(
		context: ExecutionContext,
		requestId: string,
		req: any,
	) {
		const { ip, ips, method, originalUrl, headers, body, auditUser, user } =
			req;

		const userPayload = {
			id: auditUser?.id ?? user?.id,
			name: auditUser?.name ?? user?.name,
			organizationId: user?.employee?.organizationId,
			organizationName: user?.employee?.organization?.name,
			tenantId: req.headers["x-tenant-id"],
			...(auditUser ?? user),
		};
		this.requestContext.set("user", userPayload);

		const log: CreateAuditLogDto = {
			id: requestId,
			requestMethod: method,
			application:
				process.env.APPLICATION_NAME! ?? process.env.APP_NAME! ?? "DEFAULT",
			module: originalUrl.split("/")[2] ?? "DEFAULT",
			requestBody: originalUrl.includes("/auth") ? {} : body,
			requestHeader: this.mapHeaders(headers),
			statusCode: 201,
			ipAddress: ips?.length ? ips[0] : ip,
			executionTime: 0,
			user: userPayload,
		};

		this.rmsRMQClient.emit(RegisterRequestAudit, log);
	}

	private handleEventAuditInitiation(context: any, requestId: string) {
		const eventPayload = context.getArgs()[0];
		const eventPattern = context.getArgs()[1].args[2];

		const userPayload = {};
		this.requestContext.set("user", userPayload);

		const log: CreateAuditLogDto = {
			id: requestId,
			requestMethod: EAuditLogRequestMethod.EVENT,
			application:
				process.env.APPLICATION_NAME! ?? process.env.APP_NAME! ?? "DEFAULT",
			module: eventPattern ?? "DEFAULT",
			requestBody: eventPayload,
			requestHeader: {},
			statusCode: 201,
			ipAddress: "-",
			executionTime: 0,
			user: userPayload,
		};

		this.rmsRMQClient.emit(RegisterRequestAudit, log);
	}

	private handleTransaction(
		type: "Commit" | "Rollback",
		statusCode: number,
		requestId: string,
		startTime: number,
		remark?: string,
	) {
		const executionTime = Date.now() - startTime;

		const approvePayload: ApproveTransactionPayload = {
			requestId,
			executionTime,
			statusCode,
			remark,
		};

		this.rmsRMQClient.emit(
			type == "Commit" ? CommitRequestAudit : RollbackRequestAudit,
			approvePayload,
		);
	}

	private mapHeaders(headers: any) {
		return {
			...headers,
			authorization: headers?.authorization ? "Bearer [REDACTED]" : undefined,
			cookie: headers?.cookie ? this.mapCookies(headers.cookie) : undefined,
		};
	}

	private mapCookies(cookie: string): string[] {
		return cookie.split(";").reduce((acc: string[], c: string) => {
			const [key] = c.split("=").map((part) => part.trim());
			acc.push(key);
			return acc;
		}, []);
	}

	private handleActivityAudit(
		context: ExecutionContext,
		req: any,
		resp: any,
		meta: TActivityAuditOptions,
		outcome: "Success" | "Failure",
		remark: string | undefined,
		requestId: string,
	) {
		const { user, auditUser, headers, originalUrl } = req;

		const objectId =
			meta.objectId?.(req, resp) ??
			req.params?.id ??
			(Array.isArray(resp) ? resp[0]?.id : resp?.id);

		const payload = meta.payload?.(req, resp);
		const payloadStr = payload ? JSON.stringify(payload) : "";
		const truncatedPayload =
			payloadStr.length > 65536
				? { _truncated: true, size: payloadStr.length }
				: payload;

		const event: CreateActivityAuditDto = {
			eventTimestamp: new Date(),
			eventType:
				meta.eventType ??
				`${meta.objectType.toLowerCase()}.${context.getHandler().name.toLowerCase()}`,
			objectType: meta.objectType,
			objectId,
			outcome,
			remark,
			application:
				process.env.APPLICATION_NAME ?? process.env.APP_NAME ?? "DEFAULT",
			module: originalUrl.split("/")[2] ?? "DEFAULT",
			requestId,
			userId: auditUser?.userId ?? user?.id,
			organizationId: user?.employee?.organizationId,
			tenantId: headers["x-tenant-id"],
			user: {
				id: auditUser?.userId ?? user?.id,
				name: auditUser?.name ?? user?.name,
				email: auditUser?.email ?? user?.email,
				positionId: auditUser?.positionId,
				employeePositionId: auditUser?.employeePositionId,
			},
			payload: truncatedPayload,
		};

		this.rmsRMQClient.emit(CreateActivityAudit, event);
	}
}
