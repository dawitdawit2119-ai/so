import { Module } from "@nestjs/common";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { MinioModule } from "nestjs-minio-client";
import { EmployeeSignatureService } from "./service/signature.service";
import { EmployeeSignatureRepository } from "./repositories/signature.repository";
import { EmployeeSignatureController } from "./controllers/signature.controller";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { EmployeeStampService } from "./service/stamp.service";
import { EmployeeStampRepository } from "./repositories/stamp.repository";
import { EmployeeStampController } from "./controllers/stamp.controller";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";
import { Seal } from "@/so/entities/iam/record-element/seal.entity";
import { SealController } from "./controllers/seal.controller";
import { SealRepository } from "./repositories/seal.repository";
import { SealService } from "./service/seal.service";
import { RecordHeader } from "@/so/entities/iam/record-element/header.entity";
import { RecordFooter } from "@/so/entities/iam/record-element/footer.entity";
import { RecordHeaderController } from "./controllers/header.controller";
import { RecordFooterController } from "./controllers/footer.controller";
import { RecordFooterService } from "./service/footer.service";
import { RecordFooterRepository } from "./repositories/footer.repository";
import { RecordHeaderRepository } from "./repositories/header.repository";
import { RecordHeaderService } from "./service/header.service";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Seal,
			EmployeeSignature,
			EmployeeStamp,
			RecordHeader,
			RecordFooter,
		]),
		MinioModule.register(minioConfig),
		FileUploadModule,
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
	controllers: [
		SealController,
		EmployeeSignatureController,
		EmployeeStampController,
		RecordHeaderController,
		RecordFooterController,
	],
	providers: [
		FileUploadService,
		SealRepository,
		SealService,
		EmployeeSignatureRepository,
		EmployeeSignatureService,
		EmployeeStampRepository,
		EmployeeStampService,
		RecordHeaderRepository,
		RecordHeaderService,
		RecordFooterRepository,
		RecordFooterService,
	],
})
export class RecordElementModule {}
