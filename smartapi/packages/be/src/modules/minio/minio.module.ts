import { Module } from "@nestjs/common";
import { FileUploadService } from "./minio.service";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "./minio.config";

@Module({
	imports: [MinioModule.register(minioConfig)],
	providers: [FileUploadService],
	exports: [FileUploadService],
})
export class FileUploadModule {}
