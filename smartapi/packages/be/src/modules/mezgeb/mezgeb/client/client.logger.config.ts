import { ClientProviderOptions, Transport } from "@nestjs/microservices";
import {
	AuditDeadLetterExchange,
	ClientLoggerInterceptorKey,
	AuditLoggerRMQQueue,
	DeadAuditRoutingKey,
} from "../mezgeb.enum";
import { getRmqUrl } from "../mezgeb.options";

export function getAuditLoggerConfig(): ClientProviderOptions {
	return {
		name: ClientLoggerInterceptorKey,
		transport: Transport.RMQ,
		options: {
			urls: [getRmqUrl()],
			queue: AuditLoggerRMQQueue,
			prefetchCount: 1,
			noAck: true,
			isGlobalPrefetchCount: true,
			socketOptions: {
				frameMax: 16384,
				heartbeat: 60,
			},
			queueOptions: {
				durable: true,
				deadLetterExchange: AuditDeadLetterExchange,
				deadLetterRoutingKey: DeadAuditRoutingKey,
			},
		},
	};
}

/** @deprecated Use getAuditLoggerConfig() for config-driven URLs */
export const auditLoggerConfig = getAuditLoggerConfig();
