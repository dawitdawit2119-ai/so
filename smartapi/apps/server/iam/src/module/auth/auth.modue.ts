import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserCredential } from "@/so/entities/iam/user/user-credential.entity";
import { UserVerification } from "@/so/entities/iam/user/user-verification.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { SystemConfiguration } from "@/so/entities/iam/system-configuration/system-configuration.entity";
import { SystemConfigurationRepository } from "../system-configuration/repositories/system-configuration.repository";
import { PasswordLengthConstraint } from "./decorators/password-length.decorator";
import { AuthRepository } from "./repositories/auth.repository";
import { AuthService } from "./services/auth.service";
import { AuthController } from "./controllers/auth.controller";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { HttpModule } from "@nestjs/axios";
import { FaydaService } from "./services/fayda.service";
import { SessionService } from "./services/session.service";
import { SessionRepository } from "./repositories/session.repository";
import { SessionController } from "./controllers/session.controller";
import { ETradeService } from "./services/eTrade.service";
import { FaydaAuthorizationTransaction } from "@/so/entities/iam/user/fayda-authorization-transaction.entity";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			User,
			UserCredential,
			UserVerification,
			SystemConfiguration,
			FaydaAuthorizationTransaction,
		]),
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
		]),
		HttpModule,
		NotificationModule,
	],
	controllers: [AuthController, SessionController],
	providers: [
		AuthRepository,
		AuthService,
		TransactionService,
		FaydaService,
		ETradeService,
		SessionRepository,
		SessionService,
		SystemConfigurationRepository,
		PasswordLengthConstraint,
	],
})
export class AuthModule {}
