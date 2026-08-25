import { Module } from "@nestjs/common";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { ClamavController } from "./clamav.controller";
import { ClamavService } from "./clamav.service";

@Module({
	imports: [MinioModule.register(minioConfig), FileUploadModule],
	controllers: [ClamavController],
	providers: [ClamavService],
})
export class ClamavModule {}
