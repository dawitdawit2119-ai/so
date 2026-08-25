import {
	BadRequestException,
	Injectable,
	NotFoundException,
	Logger,
} from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EEscalationNotificationType } from "@/so/utils/enums/iam/escalation-notification-type.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class EscalationService {
	private readonly logger = new Logger(EscalationService.name);

	constructor(
		@InjectDataSource()
		private dataSource: DataSource,
		private readonly notificationService: NotificationService,
	) {}

	private readonly WORK_START_HOUR = 9;
	private readonly WORK_END_HOUR = 17;

	async escalateRecords() {
		const manager = this.dataSource.manager;

		const outgoingInstances = await manager
			.getRepository(OutgoingInstance)
			.createQueryBuilder("instance")
			.innerJoinAndSelect("instance.currentStep", "currentStep")
			.innerJoinAndSelect("currentStep.unit", "unit")
			.innerJoinAndSelect("unit.configuration", "configuration")
			.leftJoinAndSelect("instance.outgoingHistories", "outgoingHistories")
			.innerJoinAndSelect("instance.record", "record")
			.innerJoinAndSelect("record.content", "content")
			.where(`
					configuration.escalationHour IS NOT NULL
					OR configuration.urgentLetterEscalationHour IS NOT NULL
					OR configuration.onReviewLetterEscalationHour IS NOT NULL
				`)
			.andWhere("instance.isCurrent = :isCurrent", { isCurrent: true })
			.andWhere("content.isCurrent = :isContentCurrent", {
				isContentCurrent: true,
			})
			.select([
				"instance.id",
				"instance.createdAt",
				"instance.onReview",
				"instance.reviewStartDate",
				"currentStep.id",
				"currentStep.parentPositionId",
				"currentStep.name",
				"unit.id",
				"configuration.id",
				"configuration.escalationHour",
				"configuration.urgentLetterEscalationHour",
				"configuration.onReviewLetterEscalationHour",
				"configuration.urgentOnReviewLetterEscalationHour",
				"configuration.escalationNotificationType",
				"configuration.escalationNotificationChannel",
				"outgoingHistories.id",
				"outgoingHistories.createdAt",
				"record.id",
				"record.isUrgent",
				"record.recordTypeKey",
				"content.id",
				"content.isCurrent",
				"content.version",
				"content.subject",
			])
			.getMany();

		const now = new Date();
		for (const instance of outgoingInstances) {
			try {
				const latestResponse =
					instance.outgoingHistories?.length > 0
						? instance.outgoingHistories.sort(
								(a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
							)[0].createdAt
						: instance.createdAt;

				const escalationHour = this.getEscalationHour(instance);

				if (escalationHour === 0) {
					continue;
				}

				const totalHoursPassed = this.getWorkingHoursPassed(
					latestResponse,
					now,
				);
				const shouldEscalate = totalHoursPassed > escalationHour;

				if (!shouldEscalate) {
					continue;
				}

				const config = instance.currentStep?.unit?.configuration;
				const notificationType =
					config?.escalationNotificationType ??
					EEscalationNotificationType.JUMP;
				const notificationChannel =
					config?.escalationNotificationChannel ?? ENotificationChannel.IN_APP;
				const currentContent = instance.record.content?.find(
					(c) => c.isCurrent,
				);

				await this.handleEscalation(manager, {
					notificationType,
					notificationChannel,
					currentStepId: instance.currentStep.id,
					parentPositionId: instance.currentStep.parentPositionId,
					recordId: instance.record.id,
					recordContentId: currentContent?.id,
					version: currentContent?.version,
					subject: currentContent?.subject,
					recordTypeKey: instance.record.recordTypeKey,
					currentStepName: instance.currentStep.name,
					outgoingInstanceId: instance.id,
				});
			} catch (error) {
				this.logger.error(
					`Escalation failed for record ${instance.record?.id}, instance ${instance.id}`,
					error,
				);
			}
		}
	}

	async escalateRecord(recordId: string) {
		const manager = this.dataSource.manager;

		const outgoingInstance = await manager
			.getRepository(OutgoingInstance)
			.findOne({
				where: {
					recordId,
					isCurrent: true,
				},
				relations: {
					record: {
						content: true,
					},
					currentStep: {
						unit: {
							configuration: true,
						},
					},
				},
				select: {
					id: true,
					recordId: true,
					currentStepId: true,
					currentStep: {
						id: true,
						parentPositionId: true,
						name: true,
						unit: {
							id: true,
							configuration: {
								id: true,
								escalationNotificationType: true,
								escalationNotificationChannel: true,
							},
						},
					},
					record: {
						id: true,
						initiatorId: true,
						recordTypeKey: true,
						content: {
							id: true,
							isCurrent: true,
							version: true,
							subject: true,
						},
					},
				},
			});

		if (!outgoingInstance) {
			throw new NotFoundException("outgoing_instance_not_found");
		}

		const config = outgoingInstance.currentStep?.unit?.configuration;
		const notificationType =
			config?.escalationNotificationType ?? EEscalationNotificationType.JUMP;
		const notificationChannel =
			config?.escalationNotificationChannel ?? ENotificationChannel.IN_APP;
		const currentContent = outgoingInstance.record.content?.find(
			(c) => c.isCurrent,
		);
		if (
			[
				EEscalationNotificationType.JUMP,
				EEscalationNotificationType.NOTIFY_PARENT_STEP,
			].includes(notificationType) &&
			!outgoingInstance.currentStep.parentPositionId
		) {
			throw new BadRequestException("parent_position_not_found");
		}
		await this.handleEscalation(manager, {
			notificationType,
			notificationChannel,
			currentStepId: outgoingInstance.currentStepId,
			parentPositionId: outgoingInstance.currentStep.parentPositionId,
			recordId: outgoingInstance.recordId,
			recordContentId: currentContent?.id,
			version: currentContent?.version,
			subject: currentContent?.subject,
			recordTypeKey: outgoingInstance.record.recordTypeKey,
			currentStepName: outgoingInstance.currentStep.name,
			outgoingInstanceId: outgoingInstance.id,
		});
	}

	private async handleEscalation(
		manager: EntityManager,
		instance: {
			notificationType: EEscalationNotificationType;
			notificationChannel: ENotificationChannel;
			currentStepId: string;
			parentPositionId?: string;
			recordId: string;
			recordContentId?: string;
			version?: number;
			subject?: string;
			recordTypeKey?: string;
			currentStepName?: LocaleValidationDto;
			outgoingInstanceId: string;
		},
	) {
		if (
			instance.notificationType === EEscalationNotificationType.JUMP &&
			instance.parentPositionId
		) {
			await this.escalateOneStep(manager, {
				currentStepId: instance.currentStepId,
				parentPositionId: instance.parentPositionId,
				escalationMessage: "Escalated by system",
				recordId: instance.recordId,
				recordContentId: instance.recordContentId,
				version: instance.version,
				outgoingInstanceId: instance.outgoingInstanceId,
			});
		} else if (
			instance.notificationType === EEscalationNotificationType.NOTIFY_STEP
		) {
			await this.notifyEscalation(manager, {
				...instance,
				targetPositionId: instance.currentStepId,
				notificationType: EEscalationNotificationType.NOTIFY_STEP,
			});
		} else if (
			instance.notificationType ===
				EEscalationNotificationType.NOTIFY_PARENT_STEP &&
			instance.parentPositionId
		) {
			await this.notifyEscalation(manager, {
				...instance,
				targetPositionId: instance.parentPositionId,
				notificationType: EEscalationNotificationType.NOTIFY_PARENT_STEP,
			});
		}
	}

	private async notifyEscalation(
		manager: EntityManager,
		instance: {
			notificationChannel: ENotificationChannel;
			currentStepId: string;
			recordId: string;
			recordContentId?: string;
			version?: number;
			subject?: string;
			recordTypeKey?: string;
			currentStepName?: LocaleValidationDto;
			outgoingInstanceId: string;
			targetPositionId: string;
			notificationType: EEscalationNotificationType;
		},
	) {
		const notificationContent =
			instance.notificationType === EEscalationNotificationType.NOTIFY_STEP
				? this.createStepEscalationNotification(instance.subject)
				: this.createParentStepEscalationNotification(
						instance.subject,
						instance.currentStepName,
					);

		await this.notificationService.sendNotification(
			[
				{
					appKey: "SmartOffice:Record",
					channel: instance.notificationChannel,
					subject: notificationContent,
					content: notificationContent,
					metadata: {
						recordType: instance.recordTypeKey,
						route: "Outgoing",
					},
					positionId: instance.targetPositionId,
					itemId: instance.recordId,
					itemType: "Record",
				},
			],
			manager,
		);

		const historyComment =
			instance.notificationType === EEscalationNotificationType.NOTIFY_STEP
				? "Escalation reminder sent to approver"
				: "Escalation reminder sent to parent approver";

		const history = manager.getRepository(OutgoingHistory).create({
			action: ERecordWorkflowAction.ESCALATED,
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			employeePositionId: null,
			positionId: instance.currentStepId,
			comment: historyComment,
			recordContentId: instance.recordContentId,
			outgoingInstanceId: instance.outgoingInstanceId,
			delegatorEmployeePositionId: null,
			isWithDelegation: false,
			recordId: instance.recordId,
			version: instance.version,
		});
		await manager.getRepository(OutgoingHistory).insert(history);
	}

	private createStepEscalationNotification(subject?: string) {
		return {
			am: `ደብዳቤ ጉዳዩ፡ "${subject ?? ""}" ለማጽደቅ በቂ ጊዜ አልፏል። እባኮትን ይመልከቱ።`,
			en: `The record titled '${subject ?? ""}' is pending your approval and has exceeded the allowed time. Please review it.`,
		};
	}

	private createParentStepEscalationNotification(
		subject?: string,
		currentStepName?: LocaleValidationDto,
	) {
		return {
			am: `ደብዳቤ ጉዳዩ፡ "${subject ?? ""}" በ${currentStepName?.am ?? "የአሁኑ አካል"} አልተጸድቀም። እባኮትን ይከታተሉ።`,
			en: `The record titled '${subject ?? ""}' has not been approved by ${currentStepName?.en ?? "the current approver"}. Please follow up.`,
		};
	}

	private async escalateOneStep(
		manager: EntityManager,
		instance: {
			currentStepId: string;
			parentPositionId: string;
			escalationMessage: string;
			recordId: string;
			recordContentId: string;
			version: number;
			outgoingInstanceId: string;
		},
	) {
		await safeSave(
			manager.getRepository(OutgoingInstance),
			{ id: instance.outgoingInstanceId },
			{
				currentStepId: instance.parentPositionId,
			},
		);
		const history = manager.getRepository(OutgoingHistory).create({
			action: ERecordWorkflowAction.ESCALATED,
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			employeePositionId: null,
			positionId: instance.currentStepId,
			comment: instance.escalationMessage,
			recordContentId: instance.recordContentId,
			outgoingInstanceId: instance.outgoingInstanceId,
			delegatorEmployeePositionId: null,
			isWithDelegation: false,
			recordId: instance.recordId,
			version: instance.version,
		});
		await manager.getRepository(OutgoingHistory).insert(history);
	}

	getEscalationHour(instance: OutgoingInstance): number {
		const config = instance.currentStep?.unit?.configuration;

		const {
			escalationHour = 3,
			urgentLetterEscalationHour = 2,
			onReviewLetterEscalationHour = 10,
			urgentOnReviewLetterEscalationHour = 1,
		} = config;

		switch (true) {
			// Urgent + On Review → fallback to urgent if not set
			case instance.record.isUrgent && instance.onReview:
				return urgentOnReviewLetterEscalationHour ?? urgentLetterEscalationHour;

			// Urgent only
			case instance.record.isUrgent && !instance.onReview:
				return urgentLetterEscalationHour ?? escalationHour;

			// On Review only → fallback to normal if not set
			case !instance.record.isUrgent && !instance.onReview:
				return onReviewLetterEscalationHour ?? escalationHour;

			// Default
			default:
				return escalationHour ?? 0;
		}
	}

	getWorkingHoursPassed(startDate: Date, endDate: Date = new Date()): number {
		let totalHours = 0;
		const current = new Date(startDate);

		while (current < endDate) {
			const day = current.getDay(); // 0 = Sunday, 6 = Saturday

			if (day !== 0 && day !== 6) {
				const workStart = new Date(current);
				workStart.setHours(this.WORK_START_HOUR, 0, 0, 0);

				const workEnd = new Date(current);
				workEnd.setHours(this.WORK_END_HOUR, 0, 0, 0);

				// Overlap between current → endDate and working hours
				const from = new Date(Math.max(workStart.getTime(), current.getTime()));
				const to = new Date(Math.min(workEnd.getTime(), endDate.getTime()));

				if (from < to) {
					totalHours += (to.getTime() - from.getTime()) / (1000 * 60 * 60);
				}
			}

			// Move to next day
			current.setDate(current.getDate() + 1);
			current.setHours(0, 0, 0, 0);
		}

		return totalHours;
	}
}
