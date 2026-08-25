import { Document } from "@/so/entities/dms/document/document.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { RecordForwardRoute } from "@/so/entities/record/record/record-forward-route.entity";
import { RecordStamp } from "@/so/entities/record/record/record-stamp.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { FormActionSignature } from "@/so/entities/record/workflow/form-action-signature.entity";
import { FormSignatureStamp } from "@/so/entities/record/workflow/form-signature-stamp.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EPermissionKey, EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import {
	EPReferredLanguage,
	ERecordSequenceType,
	ERecordType,
	ERecordViewerType,
} from "@/so/utils/enums/statuses/record-type.enum";
import {
	ERecordWorkflowKind,
	ERequestFormDocumentWorkflowStatus,
	ERequestFormSignatureSlot,
} from "@/so/utils/enums/statuses/request-form.enum";
import {
	EMailBoxRecordStatus,
	EOutgoingWorkflowStatus,
} from "@/so/utils/enums/statuses/workflow-status.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	OutgoingInstanceQueryParamsDto,
	RecordQueryParamsDto,
} from "src/module/record/dtos/record-query.dto";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { generateReferenceNumber } from "src/utils/reference-number";
import { recordRequestsSkipOneLevel } from "src/utils/skip-one-level";
import {
	Brackets,
	DataSource,
	EntityManager,
	In,
	IsNull,
	Repository,
} from "typeorm";
import { RecordViewerRepository } from "./record-viewer.repository";
import { WorkflowDefinitionRepository } from "./workflow-definition.repository";

@Injectable()
export class OutgoingInstanceRepository {
	constructor(
		@InjectRepository(OutgoingInstance)
		private readonly outgoingInstanceRepository: Repository<OutgoingInstance>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly recordViewerRepository: RecordViewerRepository,
		private readonly workflowDefinitionRepository: WorkflowDefinitionRepository,
	) {}

	async sendBackWorkflow(
		manager: EntityManager,
		payload: {
			instanceId: string;
			recordId: string;
			action: ERecordWorkflowAction;
		},
	) {
		await Promise.all([
			safeSave(
				manager.getRepository(OutgoingInstance),
				{ id: payload.instanceId },
				{
					status: EOutgoingWorkflowStatus.FINISHED,
				},
			),
			safeSave(
				manager.getRepository(Record),
				{ id: payload.recordId },
				{
					statusKey:
						payload.action === ERecordWorkflowAction.SEND_BACK
							? RecordStatusLabel[ERecordStatus.ADJUSTMENT]
							: RecordStatusLabel[ERecordStatus.REJECTED],
				},
			),
		]);
	}

	async updateInstance(
		manager: EntityManager,
		instance: OutgoingInstance,
		sendToRo: boolean,
		history: Partial<OutgoingHistory>,
		recordId: string,
	) {
		const isOnAdjustment =
			history.action === ERecordWorkflowAction.SEND_BACK &&
			!instance.currentStepId;

		if (isOnAdjustment) {
			await this.duplicateRecordContent(manager, recordId);
			// Keep Prepared By — send-back often returns to checker/approver
			// steps, not the form preparer. Only undo later workflow stamps.
			await manager.getRepository(FormSignatureStamp).delete({
				recordId,
				slot: In([
					ERequestFormSignatureSlot.CHECKED_BY,
					ERequestFormSignatureSlot.APPROVED_BY,
				]),
			});
			await manager.getRepository(FormActionSignature).delete({ recordId });
			const links = await manager.getRepository(RecordDmsLink).find({
				where: { recordId },
				select: { documentId: true },
			});
			const documentIds = [
				...new Set(links.map((link) => link.documentId).filter(Boolean)),
			];
			if (documentIds.length) {
				await manager.getRepository(Document).update(
					{ id: In(documentIds) },
					{
						isLockedForRequestForm: false,
						requestFormLockedAt: null,
					},
				);
			}
		}

		const isRejected = history.action === ERecordWorkflowAction.REJECT;

		await manager.getRepository(OutgoingHistory).update(
			{
				recordId,
				employeePositionId: history.employeePositionId,
			},
			{ isCurrent: false },
		);

		const savedHistory = await manager
			.getRepository(OutgoingHistory)
			.save(history);

		const [, x] = await Promise.all([
			safeSave(
				manager.getRepository(OutgoingInstance),
				{ id: instance.id },
				instance,
			),
			isRejected
				? safeSave(
						manager.getRepository(Record),
						{ id: instance.recordId },
						{
							statusKey: RecordStatusLabel[ERecordStatus.REJECTED],
						},
					)
				: isOnAdjustment
					? safeSave(
							manager.getRepository(Record),
							{ id: instance.recordId },
							{
								statusKey: RecordStatusLabel[ERecordStatus.ADJUSTMENT],
							},
						)
					: Promise.resolve(),
		]);
	}

	async updateRecordPrefix(
		recordId: string,
		recordPrefixId: string,
		manager: EntityManager,
	) {
		await safeSave(
			manager.getRepository(Record),
			{ id: recordId },
			{ recordPrefixId },
		);
	}

	async getPositionForWorkflow(positionId: string, manager: EntityManager) {
		return await manager.getRepository(Position).findOne({
			where: {
				id: positionId,
			},
			select: {
				id: true,
				parentPositionId: true,
			},
		});
	}

	async updateLatestTagForOutgoingHistory(
		manager: EntityManager,
		positionId: string,
		recordId: string,
	) {
		await safeSave(
			manager.getRepository(OutgoingHistory),
			{
				recordId: recordId,
				positionId: positionId,
			},
			{ isCurrent: false },
		);
	}

	async getGrandparentPositionId(
		parentPositionId: string,
		manager: EntityManager,
	): Promise<string | null> {
		const parent = await manager.getRepository(Position).findOne({
			where: { id: parentPositionId },
			select: { id: true, parentPositionId: true },
		});
		return parent?.parentPositionId ?? null;
	}

	private async resolveBankRecordSteps(
		manager: EntityManager,
		unitId: string,
	): Promise<Array<{ currentStepId: string; skippedPositionId: null }>> {
		const positions = await manager.getRepository(Position).find({
			where: {
				unitId,
				parentPositionId: IsNull(),
				// configuration: { canReceiveBankRecords: true },
			},
			relations: { configuration: true },
			select: { id: true },
		});
		if (!positions.length) {
			throw new BadRequestException("bank_record_receiver_position_not_found");
		}
		return positions.map((p) => ({
			currentStepId: p.id,
			skippedPositionId: null,
		}));
	}

	async resolveInitialOutgoingStep(
		manager: EntityManager,
		initiatorPositionId: string,
		skipOneLevel: boolean,
		user: TCurrentUser,
		forwardToPositionId?: string,
		recordTypeKey?: ERecordType,
		unitId?: string,
	): Promise<
		Array<{ currentStepId: string; skippedPositionId: string | null }>
	> {
		if (
			recordTypeKey === ERecordType.BANK &&
			unitId &&
			user.employee.position.positionType.key ===
				EPositionTypeKey.FINANCE_EXECUTIVE
		) {
			return this.resolveBankRecordSteps(manager, unitId);
		}

		const position = await manager.getRepository(Position).findOne({
			where: { id: initiatorPositionId },
			select: { id: true, parentPositionId: true },
		});

		if (!position) {
			throw new BadRequestException("initiator_position_not_found");
		}

		if (forwardToPositionId) {
			const route = await manager.getRepository(RecordForwardRoute).findOne({
				where: {
					currentPositionId: initiatorPositionId,
					targetPositionId: forwardToPositionId,
				},
			});
			if (!route) {
				throw new BadRequestException("invalid_forward_route");
			}
			return [{ currentStepId: forwardToPositionId, skippedPositionId: null }];
		}

		if (!position.parentPositionId) {
			throw new BadRequestException("no_parent_position_for_initiator");
		}

		if (!recordRequestsSkipOneLevel(skipOneLevel)) {
			return [
				{ currentStepId: position.parentPositionId, skippedPositionId: null },
			];
		}

		const grandparentId = await this.getGrandparentPositionId(
			position.parentPositionId,
			manager,
		);

		if (!grandparentId) {
			throw new BadRequestException("no_grandparent_position_to_skip_to");
		}

		return [
			{
				currentStepId: grandparentId,
				skippedPositionId: position.parentPositionId,
			},
		];
	}

	async isUnitSkipOneLevelEnabled(unitId: string): Promise<boolean> {
		const unitConfiguration = await this.dataSource
			.getRepository(UnitConfiguration)
			.findOne({
				where: { unitId },
				select: { canUserSkipLevel: true },
			});
		return unitConfiguration?.canUserSkipLevel === true;
	}

	/** Org chart: initiator has parent and grandparent positions. */
	async checkCanSkipLevel(positionId: string): Promise<boolean> {
		const rows: { can_skip: boolean }[] = await this.dataSource.query(
			`
            SELECT (
                p.parent_position_id IS NOT NULL
                AND pp.parent_position_id IS NOT NULL
            ) AS can_skip
            FROM iam.positions p
            LEFT JOIN iam.positions pp ON pp.id = p.parent_position_id
            WHERE p.id = $1
            `,
			[positionId],
		);
		return rows[0]?.can_skip ?? false;
	}

	async canSkipOneLevelForPosition(
		positionId: string,
		unitId: string,
	): Promise<boolean> {
		const [unitAllows, structureAllows] = await Promise.all([
			this.isUnitSkipOneLevelEnabled(unitId),
			this.checkCanSkipLevel(positionId),
		]);
		return unitAllows && structureAllows;
	}

	async canSkipOneLevelForRecord(
		initiatorPositionId: string | null | undefined,
		unitId: string | null | undefined,
	): Promise<boolean> {
		if (!initiatorPositionId || !unitId) {
			return false;
		}
		return this.canSkipOneLevelForPosition(initiatorPositionId, unitId);
	}

	async resolveInitiatorPositionForRecord(
		manager: EntityManager,
		record: {
			initiatorPositionId?: string | null;
			initiatorId?: string | null;
		},
	): Promise<{ positionId: string; positionName: LocaleValidationDto }> {
		if (record.initiatorPositionId) {
			const position = await manager.getRepository(Position).findOne({
				where: { id: record.initiatorPositionId },
				select: { id: true, name: true },
			});
			if (position) {
				return { positionId: position.id, positionName: position.name };
			}
		}

		if (record.initiatorId) {
			const position = await manager.getRepository(Position).findOne({
				where: {
					employeePositions: { id: record.initiatorId },
				},
				select: { id: true, name: true },
			});
			if (position) {
				return { positionId: position.id, positionName: position.name };
			}
		}

		throw new BadRequestException("initiator_position_not_found");
	}

	async assertSkipOneLevelAllowed(
		skipOneLevel: boolean,
		initiatorPositionId: string | null | undefined,
		unitId: string | null | undefined,
	): Promise<void> {
		// Unit policy and org structure are checked only when the record requests skip.
		if (!recordRequestsSkipOneLevel(skipOneLevel)) {
			return;
		}

		if (!initiatorPositionId) {
			throw new BadRequestException(
				"skip_one_level_requires_initiator_position",
			);
		}

		if (!unitId) {
			throw new BadRequestException("skip_one_level_requires_unit");
		}

		const unitAllows = await this.isUnitSkipOneLevelEnabled(unitId);
		if (!unitAllows) {
			throw new BadRequestException("skip_one_level_disabled_for_unit");
		}

		const structureAllows = await this.checkCanSkipLevel(initiatorPositionId);
		if (!structureAllows) {
			throw new BadRequestException("skip_one_level_not_allowed");
		}
	}

	async getParentPosition(manager: EntityManager, id: string) {
		return await manager.getRepository(Position).findOne({
			where: {
				id,
			},
			relations: {
				parentPosition: {
					employeePositions: {
						employee: {
							user: true,
						},
					},
				},
			},
		});
	}

	async getWorkflowByRecordId(recordId: string) {
		return await this.outgoingInstanceRepository.findOne({
			where: {
				recordId: recordId,
				isCurrent: true,
			},
			relations: {
				record: true,
			},
		});
	}

	async getContentForROReturn(
		recordId: string,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		return await manager.getRepository(RecordContent).findOne({
			where: {
				recordId: recordId,
				record: {
					unitId: user.employee.unitId,
					statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
				},
			},
			select: {
				id: true,
				version: true,
				subject: true,
				record: {
					id: true,
					recordTypeKey: true,
					initiator: {
						id: true,
						positionId: true,
					},
				},
			},
			order: {
				version: "DESC",
			},
			relations: {
				record: {
					initiator: true,
				},
			},
		});
	}

	async returnRecordToInitiator(
		payload: {
			adjustment: boolean;
			recordId: string;
		},
		manager: EntityManager,
	) {
		if (payload.adjustment) {
			await this.duplicateRecordContent(manager, payload.recordId);
			const links = await manager.getRepository(RecordDmsLink).find({
				where: { recordId: payload.recordId },
				select: { documentId: true },
			});
			const documentIds = [
				...new Set(links.map((link) => link.documentId).filter(Boolean)),
			];
			if (documentIds.length) {
				await manager.getRepository(Document).update(
					{ id: In(documentIds) },
					{
						isLockedForRequestForm: false,
						requestFormLockedAt: null,
					},
				);
			}
		}
		await safeSave(
			manager.getRepository(Record),
			{ id: payload.recordId },
			{
				statusKey: payload.adjustment
					? RecordStatusLabel[ERecordStatus.RETURNED]
					: RecordStatusLabel[ERecordStatus.REJECTED],
			},
		);
	}

	async getWorkflowByInstanceId(id: string) {
		return await this.outgoingInstanceRepository.findOne({
			where: {
				id: id,
				isCurrent: true,
			},
		});
	}

	async checkCanROReturn(unitId: string): Promise<boolean> {
		const unitConfig = await this.dataSource
			.getRepository(UnitConfiguration)
			.findOne({
				where: { unitId },
				select: {
					canROReturn: true,
				},
			});
		return unitConfig?.canROReturn ?? false;
	}

	async auditReviewStartDate(manager: EntityManager, instanceId: string) {
		const now = new Date();

		await safeSave(
			manager.getRepository(OutgoingInstance),
			{ id: instanceId },
			{
				onReview: true,
				reviewStartDate: now,
				amharicReviewStartDate: await formatEthiopianDateAmharic(now.getTime()),
			},
		);
	}
	async getWorkflowByInstanceIdWithContent(
		id: string,
		manager?: EntityManager,
	) {
		// Avoid partial `select` with relations — TypeORM then returns
		// currentStepDefinition without columns like `action`, which breaks
		// fill-budget / stamp checks (action === undefined).
		return await manager.getRepository(OutgoingInstance).findOne({
			where: {
				id: id,
				isCurrent: true,
				record: {
					content: {
						isCurrent: true,
					},
				},
			},
			relations: {
				record: {
					content: true,
				},
				currentStepDefinition: true,
			},
		});
	}

	async getCurrentWorkflowByInstanceId(id: string, currentStepId: string) {
		return await this.outgoingInstanceRepository.findOne({
			where: {
				id: id,
				currentStepId,
				isCurrent: true,
			},
		});
	}

	async initiateWorkflow(
		manager: EntityManager,
		user: TCurrentUser,
		payload: { recordId: string; forwardToPositionId?: string },
	) {
		const record = await manager.getRepository(Record).findOne({
			where: { id: payload.recordId },
			select: {
				id: true,
				skipOneLevel: true,
				initiatorPositionId: true,
				initiatorId: true,
				unitId: true,
				recordTypeKey: true,
				workflowKind: true,
				workflowDefinitionId: true,
				requestTypeKey: true,
			},
		});

		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		if (record.workflowKind === ERecordWorkflowKind.REQUEST_FORM) {
			return this.initiateDefinedWorkflow(manager, record);
		}

		const { positionId: initiatorPositionId } =
			await this.resolveInitiatorPositionForRecord(manager, record);

		const shouldSkipOneLevel = recordRequestsSkipOneLevel(record.skipOneLevel);

		await this.assertSkipOneLevelAllowed(
			shouldSkipOneLevel,
			initiatorPositionId,
			record.unitId,
		);

		const steps = await this.resolveInitialOutgoingStep(
			manager,
			initiatorPositionId,
			shouldSkipOneLevel,
			user,
			payload.forwardToPositionId,
			record.recordTypeKey,
			record.unitId,
		);

		const instances = await Promise.all(
			steps.map(({ currentStepId }) =>
				this.createInstanceWithInvalidatingHistory(manager, {
					recordId: payload.recordId,
					currentPositionId: currentStepId,
				}),
			),
		);

		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: payload.recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.SUBMITTED],
				},
			),
			this.recordViewerRepository.includeApproverAsViewer(
				manager,
				steps.map((s) => s.currentStepId),
				ERecordViewerType.APPROVER,
				payload.recordId,
			),
		]);

		const skippedPositionId = steps[0]?.skippedPositionId ?? null;
		return { instance: instances[0], skippedPositionId };
	}

	private async initiateDefinedWorkflow(
		manager: EntityManager,
		record: Pick<
			Record,
			"id" | "unitId" | "workflowDefinitionId" | "requestTypeKey"
		>,
	) {
		await this.workflowDefinitionRepository.assertRequestFormEnabled(
			record.unitId,
			manager,
		);

		if (!record.workflowDefinitionId) {
			throw new BadRequestException("workflow_definition_id_required");
		}

		const step =
			await this.workflowDefinitionRepository.resolveInitialDefinedStep(
				manager,
				record.unitId,
				record.workflowDefinitionId,
			);

		const instance = await this.createInstanceWithInvalidatingHistory(manager, {
			recordId: record.id,
			currentPositionId: step.currentStepId,
			currentStepDefinitionId: step.currentStepDefinitionId,
		});

		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: record.id },
				{
					statusKey: RecordStatusLabel[ERecordStatus.SUBMITTED],
				},
			),
			this.recordViewerRepository.includeApproverAsViewer(
				manager,
				[step.currentStepId],
				ERecordViewerType.APPROVER,
				record.id,
			),
		]);

		return { instance, skippedPositionId: null };
	}

	async getNotificationForWorkflow(manager: EntityManager, id: string) {
		return await manager.getRepository(Record).findOne({
			where: {
				id,
			},
			relations: {
				outgoingInstances: {
					currentStep: {
						employeePositions: {
							employee: {
								user: true,
							},
						},
					},
				},
				collaborators: {
					user: true,
				},
				content: true,
			},
		});
	}

	async createInstanceWithInvalidatingHistory(
		manager: EntityManager,
		payload: {
			currentPositionId?: string;
			recordId: string;
			currentStepDefinitionId?: string;
		},
	) {
		const instance = manager.getRepository(OutgoingInstance).create({
			currentStepId: payload.currentPositionId,
			currentStepDefinitionId: payload.currentStepDefinitionId ?? null,
			recordId: payload.recordId,
		});
		await safeSave(
			manager.getRepository(OutgoingHistory),
			{ recordId: payload.recordId, positionId: payload.currentPositionId },
			{ isCurrent: false },
		);
		await manager.getRepository(OutgoingInstance).insert(instance);
		return instance;
	}

	async submitExternalRecordForRO(
		manager: EntityManager,
		recordId: string,
		recordContentId: string,
	): Promise<void> {
		const now = new Date();
		await Promise.all([
			safeSave(
				manager.getRepository(Record),
				{ id: recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
					approvedDate: now,
					amharicApprovedDate: await formatEthiopianDateAmharic(now.getTime()),
				},
			),
		]);
	}

	async attachStampToOutgoingInstance(
		manager: EntityManager,
		employeePositionId: string,
		isDelegate: boolean,
		recordContentId: string,
		stampId: string,
		version: number,
	) {
		const employeeStampId =
			stampId ?? (await this.getEmployeeStamp(manager, employeePositionId)).id;

		const recordStamp = await manager.getRepository(RecordStamp).exists({
			where: {
				recordContentId,
				stampId: employeeStampId,
				version,
			},
		});

		if (!recordStamp) {
			await manager.getRepository(RecordStamp).insert({
				recordContentId,
				stampId: employeeStampId,
				isDelegate: isDelegate ?? false,
				version,
			});
		}
	}

	private async duplicateRecordContent(
		manager: EntityManager,
		recordId: string,
	) {
		const recordContent = await manager.getRepository(RecordContent).findOne({
			where: {
				recordId: recordId,
				isCurrent: true,
			},
			relations: {
				ccs: true,
				receiverPositions: true,
				receiverEmployees: true,
				recordAttachments: true,
				nonSmartReceivers: true,
				recordTagRecords: true,
			},
		});

		await safeSave(
			manager.getRepository(RecordContent),
			{
				id: recordContent.id,
			},
			{
				isCurrent: false,
			},
		);
		await manager.getRepository(RecordContent).save({
			...recordContent,
			isCurrent: true,
			sealId: null,
			version: recordContent.version + 1,
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			id: undefined,
			updatedAt: undefined,
			createdAt: undefined,
			ccs: (recordContent.ccs ?? [])?.map((c) => ({
				...c,
				id: undefined,
				createdAt: undefined,
				updatedAt: undefined,
				seenAt: null,
				seenByEmployeePositionId: null,
				hasSeen: false,
			})),
			recordTagRecords: (recordContent.recordTagRecords ?? [])?.map((rtr) => ({
				...rtr,
				id: undefined,
				createdAt: undefined,
				updatedAt: undefined,
				recordContentId: undefined,
			})),
			receiverEmployees: recordContent.receiverEmployees.map((re) => ({
				...re,
				createdAt: undefined,
				recordContentId: undefined,
				updatedAt: undefined,
			})),
			receiverPositions: recordContent.receiverPositions.map((rp) => ({
				...rp,
				createdAt: undefined,
				recordContentId: undefined,
				updatedAt: undefined,
			})),
			nonSmartReceivers: recordContent.nonSmartReceivers.map((nsr) => ({
				...nsr,
				createdAt: undefined,
				recordContentId: undefined,
				updatedAt: undefined,
			})),
			recordAttachments: recordContent.recordAttachments.map((ra) => ({
				...ra,
				id: undefined,
				createdAt: undefined,
				recordContentId: undefined,
				updatedAt: undefined,
			})),
		});
	}

	private async getEmployeeStamp(
		manager: EntityManager,
		employeePositionId: string,
	) {
		const stamp = await manager.getRepository(EmployeeStamp).findOne({
			where: {
				employeePositionId,
				isCurrent: true,
			},
			select: {
				id: true,
				employeePositionId: true,
			},
		});

		if (!stamp) {
			throw new BadRequestException("employee_stamp_not_found");
		}
		return stamp;
	}

	async submitInternalRecordToRecordBox(
		manager: EntityManager,
		recordId: string,
		unitId: string,
	) {
		const recordBox = manager.getRepository(RecordBox).create({
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			recordId: recordId,
			unitId: unitId,
			status: EMailBoxRecordStatus.DRAFT,
			recordTypeKey: ERecordType.INTERNAL,
		});

		const now = new Date();
		await Promise.all([
			manager.getRepository(RecordBox).insert(recordBox),
			safeSave(
				manager.getRepository(Record),
				{ id: recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
					approvedDate: now,
					amharicApprovedDate: await formatEthiopianDateAmharic(now.getTime()),
				},
			),
		]);

		return recordBox;
	}

	async getRootPosition(manager: EntityManager, unitId: string) {
		return manager.getRepository(Position).findOne({
			where: { unitId, parentPositionId: IsNull() },
			select: { id: true },
		});
	}

	async getROPosition(unitId: string[]) {
		const position = await this.dataSource.getRepository(Position).find({
			where: {
				unitId: In(unitId),
				positionType: {
					positionTypePermissions: {
						permission: {
							key: EPermissionKey.CAN_DISPATCH_RECORDS,
						},
					},
				},
			},
			select: {
				id: true,
			},
		});

		return position;
	}

	async submitInternalMemo(
		manager: EntityManager,
		recordId: string,
		receiverEmployees: { id: string; positionId: string }[] = [],
		receiverPositions: { id: string; positionId: string }[] = [],
		unitId: string,
		delegateAssigneeId: string,
		recordPrefixId: string,
		assignerId: string,
		assignerPositionId: string,
		preferred_language: EPReferredLanguage,
		isCustomReferenceNumber?: boolean,
		customReferenceNumber?: string,
	) {
		const instances: IncomingInstance[] = [];
		const amharicCreatedAt = await formatEthiopianDateAmharic(
			new Date().getTime(),
		);

		for (const employee of receiverEmployees) {
			instances.push({
				isLatest: true,
				assigneeId: employee.id,
				delegateAssigneeId,
				assignerId: assignerId,
				assigneePositionId: employee.positionId,
				recordId: recordId,
				isRead: false,
				amharicCreatedAt,
				assignerPositionId,
			});
		}

		for (const position of receiverPositions) {
			instances.push({
				isLatest: true,
				assigneeId: null,
				delegateAssigneeId,
				assignerId: assignerId,
				assigneePositionId: position.positionId,
				assignerPositionId,
				recordId: recordId,
				isRead: false,
				amharicCreatedAt,
			});
		}

		// A dispatched internal memo must always have at least one inbox owner.
		// Without this guard the record status could be updated to Dispatched while
		// there is no IncomingInstance for a receiver to see.
		if (instances.length === 0) {
			throw new BadRequestException("internal_memo_receiver_required");
		}

		const createdInstances = await manager
			.getRepository(IncomingInstance)
			.create(instances);

		const unitConfiguration = await this.dataSource
			.getRepository(UnitConfiguration)
			.findOne({
				where: {
					unitId,
				},
				select: {
					internalMemoHasReferenceNumber: true,
					internalMemoReferenceNumberPrefix: true,
					referenceNumberCountFirst: true,
				},
			});

		if (
			!isCustomReferenceNumber &&
			!recordPrefixId &&
			unitConfiguration.internalMemoHasReferenceNumber &&
			!unitConfiguration.internalMemoReferenceNumberPrefix?.[preferred_language]
		) {
			throw new BadRequestException(
				"internal_memo_reference_number_prefix_not_configured",
			);
		}

		let referenceNumber: string | null = null;
		if (isCustomReferenceNumber) {
			if (!customReferenceNumber?.trim()) {
				throw new BadRequestException("custom_reference_number_required");
			}
			referenceNumber = customReferenceNumber.trim();
		} else if (unitConfiguration.internalMemoHasReferenceNumber) {
			referenceNumber =
				unitConfiguration.internalMemoHasReferenceNumber || recordPrefixId
					? await generateReferenceNumber(
							unitConfiguration.internalMemoReferenceNumberPrefix,
							unitId,
							manager,
							ERecordSequenceType.INTERNAL_MEMO,
							recordPrefixId,
							preferred_language,
							unitConfiguration.referenceNumberCountFirst,
						)
					: null;
		}

		const now = new Date();
		await Promise.all([
			manager.getRepository(IncomingInstance).insert(createdInstances),
			safeSave(
				manager.getRepository(Record),
				{ id: recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.DISPATCHED],
					approvedDate: now,
					amharicApprovedDate: await formatEthiopianDateAmharic(now.getTime()),
					dispatchedDate: now,
					amharicDispatchedDate: await formatEthiopianDateAmharic(
						now.getTime(),
					),
					referenceNumber,
				},
			),
		]);

		return createdInstances;
	}

	async getMyPendingApprovals(
		positionId: string,
		query: QueryParamsDto<OutgoingInstance>,
		outgoingQuery: OutgoingInstanceQueryParamsDto,
		user: TCurrentUser,
	) {
		return this.getPendingApprovalsByPositions(
			[positionId],
			query,
			outgoingQuery,
			user,
		);
	}

	async getAllDelegatedPendingApprovals(
		positionIds: string[],
		query: QueryParamsDto<OutgoingInstance>,
		outgoingQuery: OutgoingInstanceQueryParamsDto,
		user: TCurrentUser,
	) {
		return this.getPendingApprovalsByPositions(
			positionIds,
			query,
			outgoingQuery,
			user,
		);
	}

	async auditDispatcherOnInstance(
		manager: EntityManager,
		instanceId: string,
		dispatcherId: string,
	) {
		const now = new Date();
		const amharicDispatchedAt = await formatEthiopianDateAmharic(now.getTime());

		await safeSave(
			manager.getRepository(OutgoingInstance),
			{ id: instanceId },
			{
				dispatchedById: dispatcherId,
				dispatchedAt: now,
				amharicDispatchedAt: amharicDispatchedAt,
			},
		);
	}

	private async getPendingApprovalsByPositions(
		positionIds: string[],
		query: QueryParamsDto<OutgoingInstance>,
		recordQuery: OutgoingInstanceQueryParamsDto,
		user: TCurrentUser,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.outgoingInstanceRepository
			.createQueryBuilder("outgoing")
			.leftJoinAndSelect("outgoing.record", "record")
			.leftJoinAndSelect("record.content", "content")
			.leftJoinAndSelect("content.receiverEmployees", "receiverEmployees")
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"employeePosition",
			)
			.leftJoinAndSelect("employeePosition.employee", "employee")
			.leftJoinAndSelect("content.receiverPositions", "receiverPositions")
			.leftJoinAndSelect("receiverPositions.position", "receiverPosition")
			.leftJoinAndSelect("record.receivingUnits", "receivingUnits")
			.leftJoinAndSelect("receivingUnits.unit", "unit")
			.leftJoin("content.nonSmartReceivers", "nonSmartReceivers")
			.leftJoinAndSelect("outgoing.currentStep", "currentStep")
			.leftJoinAndSelect(
				"outgoing.currentStepDefinition",
				"currentStepDefinition",
			)
			.leftJoinAndSelect(
				"receiverEmployees.employeePosition",
				"receiverEmployeePosition",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.employee",
				"receiverEmployee",
			)
			.leftJoinAndSelect(
				"receiverEmployeePosition.position",
				"receiverEmpPosition",
			)
			.leftJoinAndSelect("record.initiator", "initiator")
			.leftJoinAndSelect("initiator.employee", "initiatorEmployee")
			.leftJoinAndSelect("initiator.position", "initiatorPosition")
			.andWhere(
				new Brackets((sub) => {
					sub
						.where("outgoing.currentStepId IN (:...positionIds)", {
							positionIds,
						})
						.orWhere("currentStepDefinition.positionId IN (:...positionIds)", {
							positionIds,
						});
				}),
			)
			.andWhere("outgoing.status = :status", {
				status: EOutgoingWorkflowStatus.ACTIVE,
			});

		if (recordQuery.onReview !== undefined) {
			qb.andWhere("outgoing.onReview = :onReview", {
				onReview: recordQuery.onReview,
			});
		}

		if (recordQuery.stepActions?.length) {
			qb.andWhere(
				new Brackets((sub) => {
					sub
						.where("currentStepDefinition.action IN (:...stepActions)", {
							stepActions: recordQuery.stepActions,
						})
						.orWhere(
							`EXISTS (
								SELECT 1
								FROM record.request_form_document_workflows rfdw
								INNER JOIN record.workflow_step_definitions rfdwStep
									ON rfdwStep.id = rfdw.current_step_definition_id
								WHERE rfdw.outgoing_instance_id = outgoing.id
									AND rfdw.status = :parallelBranchActiveStatus
									AND rfdwStep.action IN (:...stepActions)
							)`,
							{
								stepActions: recordQuery.stepActions,
								parallelBranchActiveStatus:
									ERequestFormDocumentWorkflowStatus.ACTIVE,
							},
						);
				}),
			);
		}

		if (user?.employee?.position?.isDelegate) {
			if (user?.employee?.position?.delegationStartDate) {
				qb.andWhere("outgoing.updatedAt >= :delegationStartDate", {
					delegationStartDate: user.employee.position.delegationStartDate,
				});
			}
			if (user?.employee?.position?.delegationDeadline) {
				qb.andWhere("outgoing.updatedAt <= :delegationEndDate", {
					delegationEndDate: user.employee.position.delegationDeadline,
				});
			}
		}

		this.findRecordRepository.addCommonFilters(qb, recordQuery);
		this.findRecordRepository.addReceiverFilters(qb, recordQuery);

		const [items, count] = await applyPagination(qb, query).getManyAndCount();

		return { count, items };
	}
}
