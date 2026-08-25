import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileType } from "@/so/entities/shared/file-type.entity";
import { MimeType } from "@/so/entities/shared/mime-type.entity";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { FileTypeController } from "./controllers/file-type.controller";
import { MimeTypeController } from "./controllers/mime-type.controller";
import { FileTypeService } from "./services/file-type.service";
import { MimeTypeService } from "./services/mime-type.service";
import { FileTypeRepository } from "./repositories/file-type.repository";
import { MimeTypeRepository } from "./repositories/mime-type.repository";

@Module({
	imports: [
		TypeOrmModule.forFeature([FileType, MimeType]),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.AUDIT_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.AUDIT_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
	],
	controllers: [FileTypeController, MimeTypeController],
	providers: [
		FileTypeRepository,
		MimeTypeRepository,
		FileTypeService,
		MimeTypeService,
	],
})
export class FileTypeModule {}
