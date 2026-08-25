import { Module } from "@nestjs/common";
import { IamSyncController } from "./controllers/iam-sync.controller";
import { IamSyncService } from "./services/iam-sync.service";

@Module({
	controllers: [IamSyncController],
	providers: [IamSyncService],
})
export class IamSyncModule {}
