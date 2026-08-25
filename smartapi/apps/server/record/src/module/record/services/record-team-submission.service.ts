import { Injectable, Logger } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { RecordRepository } from "../repositories/record.repository";
import { RecordCollaboratorRepository } from "../repositories/record-collaborator.repository";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";

@Injectable()
export class RecordTeamSubmissionService {
	constructor(
		private readonly recordRepository: RecordRepository,
		private readonly recordCollaboratorRepository: RecordCollaboratorRepository,
		private readonly notificationEventService: NotificationEventService,
	) {}

	async submitRecordForTeamReview(
		user: TCurrentUser,
		manager: EntityManager,
		recordId: string,
		initiatorSignatureId: string,
		isFromDirectRecordAdjustment = false,
		isFromDirectSubmit = false,
	): Promise<void> {
		const record = await this.recordRepository.findOne(recordId, manager);

		if (!record) {
			throw new Error("record_not_found");
		}

		const empId = user.employee.position.employeePositionId;
		const delegator = user.employee.delegatedPositions.find(
			(delegatedPosition) => delegatedPosition.id === user.employee.position.id,
		);

		await this.recordCollaboratorRepository.updateAllCollaborationsToDraft(
			record.id,
			manager,
		);

		await Promise.all([
			this.recordCollaboratorRepository.signCollaborationRecord(
				manager,
				recordId,
				empId,
			),
			!(isFromDirectSubmit || isFromDirectRecordAdjustment)
				? this.recordCollaboratorRepository.signRecord(manager, {
						recordId,
						signatureId: initiatorSignatureId,
						collabId: record.collaborators.find(
							(x) => x.employeePositionId === empId,
						)?.id,
						recordContentId: record.content?.find((c) => c.isCurrent)?.id,
						version: record.content?.find((c) => c.isCurrent)?.version,
						employeeId: user.employee.id,
						delegatorId: delegator ? delegator.delegatorId : null,
					})
				: Promise.resolve(),
		]);

		const notificationRecord =
			await this.recordRepository.getRecordForCollaboratorNotification(
				recordId,
			);
		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.FORWARD_TO_RECORD_COLLABORATOR,
			user.employee.unitId,
			notificationRecord,
			user,
		);

		if (record.recordTypeKey === ERecordType.DIRECT) {
			await this.recordRepository.updateMetadataWithInitiatorSignature(
				manager,
				recordId,
				initiatorSignatureId,
			);
		}

		await this.recordRepository.submitForReview(manager, recordId);
	}
}
