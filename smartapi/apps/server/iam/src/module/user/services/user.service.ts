import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Injectable } from "@nestjs/common";
import type { User } from "@/so/entities/iam/user/user.entity";
import { UserRepository } from "../repositories/user.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { UserQueryParamsDto } from "../dtos/user-query.dto";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EUserStatus } from "@/so/utils/enums/user.enum";
import { UpdateProfileDto } from "src/module/auth/dtos/auth.dto";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { AuthRepository } from "src/module/auth/repositories/auth.repository";

@Injectable()
export class UserService extends TEntityCrudService<User> {
	constructor(
		private readonly userRepository: UserRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly authRepository: AuthRepository,
		private readonly transactionService: TransactionService,
		private readonly notificationService: NotificationService,
	) {
		super(userRepository, rmsRMQClient);
	}

	async filterUsers(
		query: QueryParamsDto<User>,
		userQueryParam: UserQueryParamsDto,
	) {
		return this.userRepository.findUsers(query, userQueryParam);
	}

	async getPendingUsers(query: QueryParamsDto<User>) {
		return this.userRepository.findPendingUsers(query);
	}

	async activateUser(id: string) {
		return this.userRepository.activateUser(id);
	}

	async deactivateUser(id: string) {
		return this.userRepository.deactivateUser(id);
	}

	async submitUserApplication(user: TCurrentUser) {
		return this.transactionService.executeInTransaction(async (qr) => {
			await this.userRepository.submitUserRequirementDocument(qr.manager, user);
		});
	}

	async findUsersByUnit(id: string, query: QueryParamsDto<User>) {
		return this.userRepository.findAllWithUnit(id, query);
	}

	async approveUser(
		userId: string,
		status: EUserStatus,
		currentUser: TCurrentUser,
	): Promise<void> {
		return this.transactionService.executeInTransaction(async (qr) => {
			await this.userRepository.approveUser(
				qr.manager,
				userId,
				status,
				currentUser,
			);

			await this.authRepository.deleteAllSessions(userId, qr.manager);

			const user = await this.userRepository.findOne(userId);
			const message = {
				subject: {
					en: "User Approval",
					am: "የተጠቃሚ ማረጋገጫ",
				},
				content: {
					en: `Your account has been ${status === "accepted" ? "accepted" : "rejected"}.`,
					am: `መለያዎ ${status === "accepted" ? "ተቀባይነት አግኝቷል" : "ተሰርዟል"}`,
				},
			};
			const notifications = [
				{
					appKey: "SmartOffice:IAM",
					channel: ENotificationChannel.IN_APP,
					recipientPhoneNumber: user.phoneNumber,
					subject: message.subject,
					content: message.content,
					recipientId: user.id,
					recipientName: user.name.am || user.name.en,
					metadata: {
						refreshToken: true,
					},
				},
			];
			await this.notificationService.sendNotification(notifications);
		});
	}

	async updateProfile(
		id: string,
		itemData: UpdateProfileDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			return await this.userRepository.updateProfile(id, itemData, qr.manager);
		});
	}

	async completeDmsOnboarding(user: TCurrentUser): Promise<void> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			await this.userRepository.completeDmsOnboarding(user.id, qr.manager);
		});
	}
}
