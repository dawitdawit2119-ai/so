import { Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Document } from "@/so/entities/dms/document/document.entity";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordReceivingUnit } from "@/so/entities/record/record/record-receiving-unit.entity";
import { RecordViewer } from "@/so/entities/record/record/record-viewer.entity";
import {
	EPReferredLanguage,
	ERecordInitiation,
	ERecordInitiatorRole,
	ERecordType,
	ERecordViewerType,
} from "@/so/utils/enums/statuses/record-type.enum";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { ERequestFormType } from "@/so/utils/enums/statuses/request-form.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import type { CreateRequestRecordDto } from "../dtos/workflow-definition.dto";

@Injectable()
export class RequestFormAttachmentRecordService {
	async createShell(
		manager: EntityManager,
		user: TCurrentUser,
		payload: {
			requestTypeKey: ERequestFormType;
			dmsLinks: CreateRequestRecordDto["dmsLinks"];
			subject?: string;
		},
	): Promise<Record> {
		const subject =
			payload.subject?.trim() ||
			(await this.resolveSubjectFromDmsLinks(manager, payload.dmsLinks)) ||
			this.defaultSubject(payload.requestTypeKey);

		const now = await formatEthiopianDateAmharic(Date.now());
		const employeePositionId = user.employee.position.isDelegate
			? user.employee.position.delegatorId
			: user.employee.position.employeePositionId;

		const content = manager.getRepository(RecordContent).create({
			subject,
			body: "",
			version: 1,
			isCurrent: true,
			amharicCreatedAt: now,
		});

		const record = manager.getRepository(Record).create({
			unitId: user.employee.unitId,
			userId: user.id,
			initiatorId: employeePositionId,
			delegateInitiatorId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: null,
			initiatorPositionId: user.employee.position.id,
			initiatedAs: ERecordInitiatorRole.POSITION,
			initiationType: ERecordInitiation.SELF,
			recordTypeKey: ERecordType.INTERNAL,
			preferredLanguage: EPReferredLanguage.AM,
			statusKey: RecordStatusLabel[ERecordStatus.DRAFT],
			isRequestFormAttachmentShell: true,
			amharicCreatedAt: now,
			content: [content],
			receivingUnits: [
				manager.getRepository(RecordReceivingUnit).create({
					unitId: user.employee.unitId,
				}),
			],
			recordViewers: [
				manager.getRepository(RecordViewer).create({
					userId: user.id,
					type: ERecordViewerType.INITIATOR,
					positionId: user.employee.position.id,
					viewedAt: new Date(),
				}),
			],
		});

		return manager.getRepository(Record).save(record);
	}

	private async resolveSubjectFromDmsLinks(
		manager: EntityManager,
		dmsLinks: CreateRequestRecordDto["dmsLinks"],
	): Promise<string | null> {
		const primary = dmsLinks.find((link) => link.isPrimary) ?? dmsLinks[0];
		if (!primary) {
			return null;
		}

		const document = await manager.getRepository(Document).findOne({
			where: { id: primary.documentId },
			select: { id: true, name: true },
		});
		const docName =
			document?.name?.en?.trim() || document?.name?.am?.trim() || "";
		if (docName) {
			return docName;
		}

		const version = primary.documentVersionId
			? await manager.getRepository(DocumentVersion).findOne({
					where: { id: primary.documentVersionId },
					select: { fileInfo: true },
				})
			: await manager.getRepository(DocumentVersion).findOne({
					where: { documentId: primary.documentId, isLatest: true },
					select: { fileInfo: true },
				});

		const fileName =
			version?.fileInfo?.originalname ?? version?.fileInfo?.fileName;
		return fileName?.trim() || null;
	}

	private defaultSubject(requestTypeKey: ERequestFormType): string {
		switch (requestTypeKey) {
			case ERequestFormType.PAYMENT_REQUEST:
				return "Payment request";
			case ERequestFormType.TRAVEL_ADVANCE:
				return "Travel advance request";
			case ERequestFormType.POOL_VEHICLE_REQUEST_FORM:
				return "Pool vehicle request form";
			case ERequestFormType.SETTLEMENT:
				return "Settlement";
			case ERequestFormType.MEMO:
				return "Internal memo";
			default:
				return "Request form";
		}
	}
}
