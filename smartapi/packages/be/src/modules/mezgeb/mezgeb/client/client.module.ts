import { Logger, Module } from "@nestjs/common";
import { APP_INTERCEPTOR, Reflector } from "@nestjs/core";
import { ClientsModule } from "@nestjs/microservices";
import { TypeOrmModule, getDataSourceToken } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { AuditDatasource } from "../mezgeb.enum";
import { ClientLoggerInterceptor } from "./client-audit.interceptor";
import { getAuditLoggerConfig } from "./client.logger.config";
import { ClientSubscriber } from "./client.subscriber";
import { RequestContextService } from "./request-context.service";

@Module({
	imports: [
		ClientsModule.register([getAuditLoggerConfig()]),
		TypeOrmModule.forFeature([]), // 👈 required even if no entities
	],
	providers: [
		Reflector,
		RequestContextService,
		{
			provide: APP_INTERCEPTOR,
			useClass: ClientLoggerInterceptor,
		},
		{
			provide: AuditDatasource,

			useFactory: (dataSource: DataSource) => dataSource,
			inject: [getDataSourceToken()],
		},
		ClientSubscriber,
	],
})
export class AuditClientModule {
	constructor() {
		Logger.log("Audit Client Module initialized");
	}
}
