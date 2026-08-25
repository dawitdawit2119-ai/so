import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserDetail } from "../../entities/iam/user/user-detail.entity";
import { UserExtension } from "../../entities/iam/user/user-extension.entity";
import { UserDetailController } from "./controllers/user-detail.controller";
import { UserDetailService } from "./services/user-detail.service";

@Module({
	imports: [TypeOrmModule.forFeature([UserDetail, UserExtension])],
	controllers: [UserDetailController],
	providers: [UserDetailService],
})
export class UserDetailModule {}
