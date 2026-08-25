import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { NotificationRepository } from "@/so/modules/notification/notification.repository";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TypeOrmModule } from "@nestjs/typeorm";

/**
 * DMS-local wiring for NotificationService (send only).
 * Avoids registering the shared NotificationController on this app.
 */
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
	providers: [
		NotificationService,
		NotificationEventService,
		NotificationRepository,
	],
	exports: [NotificationService, NotificationEventService],
})
export class DmsNotificationClientModule {}
