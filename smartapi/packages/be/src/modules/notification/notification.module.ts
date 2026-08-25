import { Module } from "@nestjs/common";
import { NotificationController } from "./notification.controller";
import { NotificationService } from "./notification.service";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ERmqInjectionToken, ERmqQueue } from "../../utils/enums/queue.enum";
import { HttpModule } from "@nestjs/axios";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Position } from "../../entities/iam/organization-structure/position.entity";
import { NotificationRepository } from "./notification.repository";
import { EmployeePosition } from "../../entities/iam/organization-structure/employee-position.entity";
import { NotificationEventService } from "./notification-event.service";

@Module({
	imports: [
		ClientsModule.register([
			{
				name: ERmqInjectionToken.SMS_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.SMS_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
			{
				name: ERmqInjectionToken.NOTIFICATION_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.NOTIFICATION_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
		HttpModule,
		TypeOrmModule.forFeature([Position, EmployeePosition]),
	],
	controllers: [NotificationController],
	providers: [
		NotificationService,
		NotificationEventService,
		NotificationRepository,
	],
	exports: [NotificationService, NotificationEventService],
})
export class NotificationModule {}
