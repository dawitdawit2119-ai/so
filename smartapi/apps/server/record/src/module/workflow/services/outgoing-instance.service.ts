import { Document } from "@/so/entities/dms/document/document.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { NotificationEventService } from "@/so/modules/notification/notification-event.service";
import { NotificationService } from "@/so/modules/notification/notification.service";
import type { TNotification } from "@/so/modules/notification/notification.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EEventEmitterKey } from "@/so/utils/enums/event-emitter.key";
import { ENotificationEventKey } from "@/so/utils/enums/notification/notification.enum";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import {
	ERecordInitiation,
	ERecordSequenceType,
	ERecordType,
	ERecordViewerType,
} from "@/so/utils/enums/statuses/record-type.enum";
import {
	ERecordWorkflowKind,
	ERequestFormCompletionMode,
	ERequestFormStepAction,
} from "@/so/utils/enums/statuses/request-form.enum";
import { EOutgoingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { isNullOrEmpty } from "@/so/utils/is-string-null";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	ERecordGenerationPoint,
	ERecordWorkflowAction,
} from "@/so/utils/types/iam/record.type";
import { TRecordMetadata } from "@/so/utils/types/record/record-metadata.type";
import {
	BadRequestException,
	Inject,
	Injectable,
	Logger,
	forwardRef,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import {
	OutgoingInstanceQueryParamsDto,
	RecordQueryParamsDto,
} from "src/module/record/dtos/record-query.dto";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { RecordCollaboratorRepository } from "src/module/record/repositories/record-collaborator.repository";
import { RecordRepository } from "src/module/record/repositories/record.repository";
import { RecordTeamSubmissionService } from "src/module/record/services/record-team-submission.service";
import { RecordSendingPolicyService } from "src/module/record/services/record-sending-policy.service";
import { generateReferenceNumber } from "src/utils/reference-number";
import {
	type TRequestFormNotificationDocs,
	buildRequestFormNotificationMetadata,
	buildRequestFormReviewCopy,
	isRequestFormWorkflow,
} from "src/utils/request-form-notification.util";
import {
	dispatchesToReceiversOnCompletion,
	isLetterBundleContext,
	requiresSendToRoCompletion,
} from "src/utils/request-form-workflow-mode.util";
import { EntityManager, In, IsNull, Not } from "typeorm";
import {
	ConfirmFinancialRecordDto,
	DirectDispatchRecordDto,
	DispatchRecordDto,
	InstanceActionDto,
	RequestFormDocumentCommentDto,
	SendBackActionDto,
	SendToRoDto,
} from "../dtos/outgoing-instance.dto";
import { OutgoingHistoryRepository } from "../repositories/outgoing-history.repository";
import { OutgoingInstanceRepository } from "../repositories/outgoing-instance.repository";
import { RecordViewerRepository } from "../repositories/record-viewer.repository";
import { RecordBoxRepository } from "../repositories/recordbox.repository";
import { WorkflowDefinitionRepository } from "../repositories/workflow-definition.repository";
import { RequestFormDmsHandoffService } from "./request-form-dms-handoff.service";
import { RequestFormParallelWorkflowService } from "./request-form-parallel-workflow.service";
import { RequestFormStepDocumentAccessService } from "./request-form-step-document-access.service";
import { WorkflowDefinitionService } from "./workflow-definition.service";
@Injectable()
export class OutgoingInstanceService {
	private readonly logger = new Logger(OutgoingInstanceService.name);

	constructor(
		private readonly outgoingInstanceRepository: OutgoingInstanceRepository,
		private readonly outgoingHistoryRepository: OutgoingHistoryRepository,
		private readonly recordRepository: RecordRepository,
		private readonly recordBoxRepository: RecordBoxRepository,
		private readonly transactionRepository: TransactionService,
		private readonly recordCollaboratorRepository: RecordCollaboratorRepository,
		private readonly mailboxRepository: RecordBoxRepository,
		private readonly findRecordRepository: FindRecordRepository,
		private eventEmitter: EventEmitter2,
		private readonly recordViewerRepository: RecordViewerRepository,
		private notificationService: NotificationService,
		private readonly notificationEventService: NotificationEventService,
		private readonly recordTeamSubmissionService: RecordTeamSubmissionService,
		private readonly workflowDefinitionRepository: WorkflowDefinitionRepository,
		private readonly requestFormDmsHandoffService: RequestFormDmsHandoffService,
		private readonly requestFormParallelWorkflowService: RequestFormParallelWorkflowService,
		private readonly requestFormStepDocumentAccessService: RequestFormStepDocumentAccessService,
		private readonly recordSendingPolicyService: RecordSendingPolicyService,
		@Inject(forwardRef(() => WorkflowDefinitionService))
		private readonly workflowDefinitionService: WorkflowDefinitionService,
		// private readonly recordPrefixRepository: RecordPrefixRepository,
	) {}

	async startWorkflow(
		manager: EntityManager,
		user: TCurrentUser,
		payload: {
			recordId: string;
			subject?: string;
			forwardToPositionId?: string;
		},
	): Promise<{
		instance: OutgoingInstance;
		skippedPositionId: string | null;
	}> {
		const instance =
			await this.outgoingInstanceRepository.getWorkflowByRecordId(
				payload.recordId,
			);

		if (instance?.status === EOutgoingWorkflowStatus.ACTIVE) {
			throw new BadRequestException("active_instance_already_exists");
		}

		const record = await manager.getRepository(Record).findOne({
			where: { id: payload.recordId },
			select: {
				id: true,
				initiatorPositionId: true,
				initiatorId: true,
				recordTypeKey: true,
				workflowKind: true,
				requestTypeKey: true,
				workflowDefinitionId: true,
			},
		});

		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		const { positionName } =
			await this.outgoingInstanceRepository.resolveInitiatorPositionForRecord(
				manager,
				record,
			);

		let createdInstances: OutgoingInstance[] = [];
		let skippedPositionId: string | null = null;
		const hasDocumentWorkflowOverrides = await manager
			.getRepository(RecordDmsLink)
			.exists({
				where: {
					recordId: record.id,
					workflowDefinitionId: Not(IsNull()),
				},
			});
		if (
			record.workflowKind === ERecordWorkflowKind.REQUEST_FORM &&
			record.workflowDefinitionId &&
			(hasDocumentWorkflowOverrides ||
				isLetterBundleContext({
					recordTypeKey: record.recordTypeKey,
					workflowKind: record.workflowKind,
				}))
		) {
			createdInstances =
				await this.requestFormParallelWorkflowService.initialize(manager, {
					recordId: record.id,
					memoWorkflowDefinitionId: record.workflowDefinitionId,
				});
		}

		if (!createdInstances.length) {
			const initiated = await this.outgoingInstanceRepository.initiateWorkflow(
				manager,
				user,
				{
					recordId: payload.recordId,
					forwardToPositionId: payload.forwardToPositionId,
				},
			);
			createdInstances = [initiated.instance];
			skippedPositionId = initiated.skippedPositionId;
		}
		const createdInstance = createdInstances[0];
		if (record.workflowKind === ERecordWorkflowKind.REQUEST_FORM) {
			await this.requestFormStepDocumentAccessService.sync(manager, record.id);
		}

		try {
			const notifications = [];
			for (const targetInstance of createdInstances) {
				const scope = targetInstance.id
					? await this.requestFormParallelWorkflowService.getScope(
							manager,
							targetInstance.id,
						)
					: null;
				const reviewNotification = await this.buildWorkflowReviewNotification(
					manager,
					{
						recordId: targetInstance.recordId,
						outgoingInstanceId: targetInstance.id,
						recordTypeKey:
							record.recordTypeKey ?? instance?.record?.recordTypeKey,
						workflowKind: record.workflowKind,
						requestTypeKey: record.requestTypeKey,
						subject: payload?.subject,
						fromPosition: positionName,
						stepDefinitionId: targetInstance.currentStepDefinitionId,
						documentIds: scope?.documentIds,
						kind: "review",
					},
				);
				notifications.push({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: reviewNotification.subject,
					content: reviewNotification.content,
					metadata: {
						...reviewNotification.metadata,
						...(scope && {
							documentIds: scope.documentIds,
							documentWorkflowIds: scope.documentWorkflowIds,
							mergeKey: scope.mergeKey,
						}),
					},
					positionId: targetInstance.currentStepId,
					itemId: targetInstance.recordId,
					itemType: "Record",
				});
			}
			this.sendWorkflowNotifications(manager, notifications);

			if (skippedPositionId) {
				this.sendWorkflowNotifications(manager, [
					{
						appKey: "SmartOffice:Record",
						channel: ENotificationChannel.IN_APP,
						subject: this.createBypassNotification(
							payload?.subject,
							positionName,
						),
						content: this.createBypassNotification(
							payload?.subject,
							positionName,
						),
						metadata: {
							recordType:
								record.recordTypeKey ?? instance?.record?.recordTypeKey,
							route: isRequestFormWorkflow(record.workflowKind)
								? "FormProcessing"
								: "Outgoing",
							recordId: createdInstance.recordId,
							outgoingInstanceId: createdInstance.id,
						},
						positionId: skippedPositionId,
						itemId: createdInstance.recordId,
						itemType: "Record",
					},
				]);

				const currentContent = await manager
					.getRepository(RecordContent)
					.findOne({
						where: { recordId: payload.recordId, isCurrent: true },
						select: { id: true, version: true },
					});

				if (currentContent) {
					await this.outgoingHistoryRepository.insertSkippedLevelHistory(
						manager,
						{
							skippedPositionId,
							history: {
								amharicCreatedAt: await formatEthiopianDateAmharic(
									new Date().getTime(),
								),
								recordContentId: currentContent.id,
								version: currentContent.version,
							},
							outgoingInstanceId: createdInstance.id,
							recordId: payload.recordId,
						},
					);
				}
			}
		} catch (error) {
			console.error("Error sending notification:", error);
		}
		return { instance: createdInstance, skippedPositionId };
	}

	private createApprovalNotification(
		subject: string,
		positionName: LocaleValidationDto,
	) {
		return {
			am: `አዲስ ደብዳቤ ከ${positionName?.am} ጉዳዩ፡ "${subject}" የሆነ ደርስዎታል። እባኮትን ይመልከቱ።`,
			en: `A new record from ${positionName?.en} issue titled '${subject}' has been assigned to you. Please review it.`,
		};
	}

	/**
	 * Workflow transitions must not wait for notification persistence or delivery.
	 * Delivery is deferred until commit and deliberately uses its own connection:
	 * a released transaction manager must never be used by background work.
	 */
	private sendWorkflowNotifications(
		manager: EntityManager,
		payloads: TNotification[],
	): void {
		if (!payloads.length) return;
		this.transactionRepository.deferUntilCommit(manager, () => {
			void this.notificationService
				.sendNotification(payloads)
				.catch((error) => {
					this.logger.warn(
						`workflow notification failed: ${
							error instanceof Error ? error.message : String(error)
						}`,
					);
				});
		});
	}

	private createReturnNotification(
		subject: string,
		positionName: LocaleValidationDto,
	) {
		return {
			am: `ደብዳቤ ከ${positionName?.am} ጉዳዩ፡ "${subject}"  እባኮትን ይመልከቱ።`,
			en: `Record returned by ${positionName?.en} Subject: '${subject}'  Please check.`,
		};
	}

	private async buildWorkflowReviewNotification(
		manager: EntityManager,
		payload: {
			recordId: string;
			outgoingInstanceId?: string | null;
			recordTypeKey?: string | null;
			workflowKind?: string | null;
			requestTypeKey?: string | null;
			subject?: string | null;
			fromPosition?: LocaleValidationDto | null;
			stepDefinitionId?: string | null;
			stepAction?: string | null;
			documentIds?: string[] | null;
			kind: "review" | "send_back" | "summary_handoff";
		},
	): Promise<{
		subject: LocaleValidationDto;
		content: LocaleValidationDto;
		metadata: {
			recordType?: string | null;
			route: string;
			recordId: string;
			outgoingInstanceId?: string | null;
			workflowKind?: string;
			requestTypeKey?: string | null;
			stepAction?: string | null;
			documentId?: string | null;
			documentIds?: string[];
			documentNames?: string[];
			folderId?: string | null;
			callbackUrl?: string;
		};
	}> {
		if (!isRequestFormWorkflow(payload.workflowKind)) {
			const legacy =
				payload.kind === "send_back"
					? {
							en: `Record returned for adjustment: ${payload.subject ?? ""}`.trim(),
							am: `ጥያቄ ተመልሷል: ${payload.subject ?? ""}`.trim(),
						}
					: this.createApprovalNotification(
							payload.subject ?? "",
							payload.fromPosition ?? { en: "", am: "" },
						);
			return {
				subject: legacy,
				content: legacy,
				metadata: {
					recordType: payload.recordTypeKey ?? null,
					route: "Outgoing",
					recordId: payload.recordId,
					outgoingInstanceId: payload.outgoingInstanceId ?? null,
				},
			};
		}

		let stepAction = payload.stepAction ?? null;
		if (!stepAction && payload.stepDefinitionId) {
			const step = await this.workflowDefinitionRepository.getStepById(
				payload.stepDefinitionId,
				manager,
			);
			stepAction = step?.action ?? null;
		}

		const docs = await this.loadRequestFormNotificationDocs(
			manager,
			payload.recordId,
			payload.documentIds,
		);
		const metadata = buildRequestFormNotificationMetadata({
			recordId: payload.recordId,
			outgoingInstanceId: payload.outgoingInstanceId,
			recordTypeKey: payload.recordTypeKey,
			requestTypeKey: payload.requestTypeKey,
			stepAction,
			docs,
		});
		const copy = buildRequestFormReviewCopy({
			subject: payload.subject,
			fromPosition: payload.fromPosition,
			requestTypeKey: payload.requestTypeKey,
			stepAction,
			documentNames: metadata.documentNames,
			kind: payload.kind,
		});

		return {
			subject: copy,
			content: copy,
			metadata,
		};
	}

	private async loadRequestFormNotificationDocs(
		manager: EntityManager,
		recordId: string,
		documentIds?: string[] | null,
	): Promise<TRequestFormNotificationDocs[]> {
		const links = await manager.getRepository(RecordDmsLink).find({
			where: {
				recordId,
				...(documentIds?.length && { documentId: In(documentIds) }),
			},
			select: {
				documentId: true,
				role: true,
				isPrimary: true,
			},
			order: { isPrimary: "DESC", createdAt: "ASC" },
		});

		if (!links.length) {
			const content = await manager.getRepository(RecordContent).findOne({
				where: { recordId, isCurrent: true },
				select: { id: true },
			});
			if (!content?.id) {
				return [];
			}
			const attachments = await manager.getRepository(RecordAttachment).find({
				where: { recordContentId: content.id, isCurrent: true },
				select: {
					sourceDocumentId: true,
					fileInfo: true,
				},
			});
			return attachments
				.filter(
					(attachment) =>
						attachment.sourceDocumentId &&
						(!documentIds?.length ||
							documentIds.includes(attachment.sourceDocumentId)),
				)
				.map((attachment) => ({
					documentId: attachment.sourceDocumentId,
					documentName:
						attachment.fileInfo?.originalname ||
						attachment.fileInfo?.fileName ||
						"Attached form",
					folderId: null,
					role: null,
					isPrimary: false,
				}));
		}

		const linkedDocumentIds = links.map((link) => link.documentId);
		const documents = await manager.getRepository(Document).find({
			where: { id: In(linkedDocumentIds) },
			select: {
				id: true,
				name: true,
				folderId: true,
			},
		});
		const documentById = new Map(
			documents.map((document) => [document.id, document]),
		);

		return links.map((link) => {
			const document = documentById.get(link.documentId);
			const name =
				document?.name?.en?.trim() ||
				document?.name?.am?.trim() ||
				"Request form document";
			return {
				documentId: link.documentId,
				documentName: name,
				folderId: document?.folderId ?? null,
				role: link.role,
				isPrimary: link.isPrimary,
			};
		});
	}

	async sendBackToInitiator(payload: SendBackActionDto, user: TCurrentUser) {
		if (
			payload.action !== ERecordWorkflowAction.SEND_BACK &&
			payload.action !== ERecordWorkflowAction.REJECT
		) {
			throw new BadRequestException("action_not_allowed");
		}

		const canROReturn = await this.outgoingInstanceRepository.checkCanROReturn(
			user.employee.unitId,
		);
		if (!canROReturn) {
			throw new BadRequestException("ro_return_not_allowed_for_unit");
		}

		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const [history, recordContent] = await Promise.all([
				this.outgoingHistoryRepository.getRecordOutgoingHistory({
					recordId: payload.recordId,
				}),
				this.outgoingInstanceRepository.getContentForROReturn(
					payload.recordId,
					user,
					qr.manager,
				),
			]);

			if (!history || history?.count === 0) {
				throw new BadRequestException("no_history_found_for_record");
			}

			await Promise.all([
				this.outgoingHistoryRepository.createHistory(
					{
						employeePositionId: user.employee.position.employeePositionId,
						delegatorEmployeePositionId: user?.employee?.position?.delegatorId,
						recordContentId: recordContent.id,
						action: ERecordWorkflowAction.SEND_BACK_BY_RO,
						comment: payload.comment,
						version: recordContent.version,
						recordId: payload.recordId,
					},
					qr.manager,
				),
				this.outgoingInstanceRepository.returnRecordToInitiator(
					{
						recordId: payload.recordId,
						adjustment: payload.action === ERecordWorkflowAction.SEND_BACK,
					},
					qr.manager,
				),
			]);

			try {
				await this.notificationService.sendNotification(
					history.items
						.map((item) => item.employeePosition)
						.map((position) => ({
							appKey: "SmartOffice:Record",
							channel: ENotificationChannel.IN_APP,
							subject: this.createReturnNotification(
								recordContent.subject,
								user.employee.position.name,
							),
							content: this.createReturnNotification(
								recordContent.subject,
								user.employee.position.name,
							),
							metadata: {
								recordType: recordContent?.record?.recordTypeKey,
								route: "Outgoing",
							},
							employeePositionId: position.id,
							positionId: position.positionId,
							itemId: payload.recordId,
							itemType: "Record",
						})),
					qr.manager,
				);

				await this.notificationService.sendNotification(
					[
						{
							appKey: "SmartOffice:Record",
							channel: ENotificationChannel.IN_APP,
							subject: this.createReturnNotification(
								recordContent.subject,
								user.employee.position.name,
							),
							content: this.createReturnNotification(
								recordContent.subject,
								user.employee.position.name,
							),
							metadata: {
								recordType: recordContent?.record?.recordTypeKey,
								route: "Outgoing",
							},
							employeePositionId: recordContent.record.initiator.id,
							recipientId: recordContent.record.initiator.employeeId,
							positionId: recordContent.record.initiator.positionId,
							itemId: payload.recordId,
							itemType: "Record",
						},
					],
					qr.manager,
				);
			} catch (error) {
				console.error(
					"Error sending notification for send back to initiator:",
					error,
				);
			}
		});
	}

	async startReview(id: string, user: TCurrentUser) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const instance =
				await this.outgoingInstanceRepository.getWorkflowByInstanceIdWithContent(
					id,
					qr.manager,
				);
			const isParallelDocumentGroup = instance?.id
				? await this.requestFormParallelWorkflowService.isParallelInstance(
						qr.manager,
						instance.id,
					)
				: false;
			if (
				instance?.record?.workflowKind === ERecordWorkflowKind.REQUEST_FORM &&
				!isParallelDocumentGroup
			) {
				await this.syncRequestFormStepContext(qr.manager, instance);
			}

			const stepPositionId =
				instance?.record?.workflowKind === ERecordWorkflowKind.REQUEST_FORM &&
				instance.currentStepDefinitionId
					? ((
							await this.workflowDefinitionRepository.getStepById(
								instance.currentStepDefinitionId,
								qr.manager,
							)
						)?.positionId ?? instance.currentStepId)
					: instance?.currentStepId;

			if (stepPositionId !== user.employee.position.id) {
				throw new BadRequestException("user_not_in_current_position");
			}

			if (instance.onReview) {
				throw new BadRequestException("instance_already_on_review");
			}

			await this.outgoingInstanceRepository.auditReviewStartDate(
				qr.manager,
				instance.id,
			);
		});
	}

	async getParallelDocumentScope(id: string, user: TCurrentUser) {
		return this.transactionRepository.executeInTransaction(async (qr) => {
			const { instance } = await this.loadAndValidateInstance(
				qr.manager,
				id,
				user,
			);
			const scope = await this.requestFormParallelWorkflowService.getScope(
				qr.manager,
				id,
			);
			if (!scope) {
				throw new BadRequestException("document_workflow_group_not_found");
			}
			const documents = await qr.manager.getRepository(Document).find({
				where: { id: In(scope.documentIds) },
				select: {
					id: true,
					name: true,
					requestFormType: true,
					folderId: true,
				},
			});
			return {
				recordId: instance.recordId,
				outgoingInstanceId: id,
				includeMemoLetter: true,
				...scope,
				documents,
			};
		});
	}

	async goToNext(
		payload: InstanceActionDto,
		user: TCurrentUser,
		manager?: EntityManager,
	) {
		if (manager) return await this.goToNextStep(manager, payload, user);

		return await this.transactionRepository.executeInTransaction(async (qr) => {
			await this.goToNextStep(qr.manager, payload, user);
		});
	}

	async confirmFinancialRecord(
		payload: ConfirmFinancialRecordDto,
		user: TCurrentUser,
	) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			await this.confirmFinancialRecordStep(qr.manager, payload, user);
		});
	}

	private async confirmFinancialRecordStep(
		manager: EntityManager,
		payload: ConfirmFinancialRecordDto,
		user: TCurrentUser,
	) {
		this.guardWorkflowAction(payload.action);

		if (
			user.employee.position.positionType.key !==
			EPositionTypeKey.FINANCE_EXECUTIVE
		) {
			throw new BadRequestException(
				"user_not_allowed_to_confirm_financial_record",
			);
		}
		const { instance, currentContent } = await this.loadAndValidateInstance(
			manager,
			payload.instanceId,
			user,
		);

		if (instance.record.recordTypeKey !== ERecordType.BANK) {
			throw new BadRequestException("only_bank_records_allowed");
		}

		const employeePositionId = user.employee.position.isDelegate
			? user.employee.position.delegatorId
			: user.employee.position.employeePositionId;

		await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
			manager,
			employeePositionId,
			user.employee.position.isDelegate,
			currentContent?.id,
			payload.stampId,
			currentContent?.version,
		);

		await this.recordCollaboratorRepository.signRecord(manager, {
			recordId: instance.recordId,
			signatureId: payload.signatureId,
			recordContentId: currentContent?.id,
			version: currentContent?.version,
			delegatorId: user?.employee?.position?.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
		});

		let nextStepId: string | null = null;
		if (payload.action === ERecordWorkflowAction.APPROVE) {
			const rootPosition =
				await this.outgoingInstanceRepository.getRootPosition(
					manager,
					instance.record.unitId,
				);

			if (!rootPosition) {
				throw new BadRequestException("root_position_not_found");
			}

			nextStepId = rootPosition.id;
		}

		const history = await this.buildOutgoingHistory(
			instance,
			payload,
			user,
			currentContent,
		);

		await this.advanceWorkflowStep(
			manager,
			instance,
			payload,
			nextStepId,
			history,
		);

		await this.sendWorkflowStepNotification(
			manager,
			instance,
			payload,
			user,
			nextStepId,
		);
	}

	private async goToNextStep(
		manager: EntityManager,
		payload: InstanceActionDto,
		user: TCurrentUser,
	) {
		this.guardWorkflowAction(payload.action);

		const { instance, position, currentContent } =
			await this.loadAndValidateInstance(manager, payload.instanceId, user);

		if (
			await this.requestFormParallelWorkflowService.isParallelInstance(
				manager,
				payload.instanceId,
			)
		) {
			const result = await this.requestFormParallelWorkflowService.advance(
				manager,
				payload,
				user,
				currentContent.id,
				currentContent.version,
			);
			if (result.checkerLetterAssets) {
				await this.applyCheckerLetterSignatureOnCheck(manager, {
					recordId: instance.recordId,
					user,
					signatureId: result.checkerLetterAssets.signatureId,
					stampId: result.checkerLetterAssets.stampId,
				});
			}
			if (result.sentToAdjustment) {
				await this.outgoingInstanceRepository.returnRecordToInitiator(
					{ adjustment: true, recordId: instance.recordId },
					manager,
				);
				await this.workflowDefinitionService.rollbackForwardFormStamps(
					manager,
					instance.recordId,
				);
				await this.notifyRequestFormDocumentOwnersOfAdjustment(
					manager,
					instance,
					user,
					undefined,
					false,
					payload.comment,
					payload.documentComments,
				);
				await this.requestFormStepDocumentAccessService.sync(
					manager,
					instance.recordId,
				);
				return;
			}
			if (result.rejected) {
				await this.outgoingInstanceRepository.returnRecordToInitiator(
					{ adjustment: false, recordId: instance.recordId },
					manager,
				);
				await this.notifyRequestFormDocumentOwnersOfAdjustment(
					manager,
					instance,
					user,
					undefined,
					true,
					payload.comment,
					payload.documentComments,
				);
				await this.requestFormStepDocumentAccessService.sync(
					manager,
					instance.recordId,
				);
				return;
			}
			if (result.allCompleted) {
				const definition = instance.record.workflowDefinitionId
					? await this.workflowDefinitionRepository.findByIdWithSteps(
							instance.record.workflowDefinitionId,
							manager,
						)
					: null;

				if (definition && requiresSendToRoCompletion(definition)) {
					throw new BadRequestException(
						"request_form_final_step_requires_send_to_ro",
					);
				}

				await this.finalizeParallelRequestFormWorkflow(manager, instance, user);
				if (definition && dispatchesToReceiversOnCompletion(definition)) {
					await this.dispatchCompletedRequestFormToReceivers(
						manager,
						instance,
						user,
					);
				}
				await this.requestFormStepDocumentAccessService.sync(
					manager,
					instance.recordId,
				);
				return;
			}
			await this.requestFormStepDocumentAccessService.sync(
				manager,
				instance.recordId,
			);
			if (result.createdInstances?.length) {
				await this.notifyParallelWorkflowGroups(
					manager,
					instance,
					result.createdInstances,
					user,
				);
			}
			return;
		}

		// Request-form workflows must always follow step definitions — never
		// parent-position hops (that leaves currentStepDefinitionId on the
		// previous step while currentStepId jumps to a parent position).
		if (instance.record.workflowKind === ERecordWorkflowKind.REQUEST_FORM) {
			if (!instance.record.workflowDefinitionId) {
				throw new BadRequestException("workflow_definition_id_required");
			}
			return this.goToNextDefinedStep(
				manager,
				payload,
				user,
				instance,
				currentContent,
			);
		}

		if (
			!position?.parentPositionId &&
			payload.action === ERecordWorkflowAction.APPROVE
		) {
			throw new BadRequestException("no_parent_position_for_current_position");
		}

		const nextStepId = position.parentPositionId;
		instance.currentStepId = nextStepId;

		const history = await this.buildOutgoingHistory(
			instance,
			payload,
			user,
			currentContent,
		);

		await this.advanceWorkflowStep(
			manager,
			instance,
			payload,
			nextStepId,
			history,
		);

		await this.sendWorkflowStepNotification(
			manager,
			instance,
			payload,
			user,
			nextStepId,
		);
	}

	private async goToNextDefinedStep(
		manager: EntityManager,
		payload: InstanceActionDto,
		user: TCurrentUser,
		instance: OutgoingInstance,
		currentContent: RecordContent,
	) {
		await this.ensureRequestFormStepContext(manager, instance);

		const currentStepDef =
			(instance.currentStepDefinitionId
				? await this.workflowDefinitionRepository.getStepById(
						instance.currentStepDefinitionId,
						manager,
					)
				: null) ?? instance.currentStepDefinition;

		if (!currentStepDef) {
			throw new BadRequestException("current_step_definition_not_found");
		}

		if (payload.action === ERecordWorkflowAction.APPROVE) {
			if (currentStepDef.action === ERequestFormStepAction.FILL_BUDGET) {
				await this.assertBudgetFieldsFilled(manager, instance.recordId);
			}

			await this.workflowDefinitionService.applyStepSignatureIfNeeded(manager, {
				recordId: instance.recordId,
				stepAction: currentStepDef.action,
				signatureSlot: currentStepDef.signatureSlot,
				stepKey: currentStepDef.key,
				user,
				outgoingInstanceId: instance.id,
				workflowStepDefinitionId: currentStepDef.id,
				writeValues: payload.writeValues,
			});

			if (
				payload.budgetFillerPositionId &&
				(currentStepDef.action === ERequestFormStepAction.STAMP_CHECKED ||
					currentStepDef.action === ERequestFormStepAction.VALIDATE)
			) {
				await safeSave(
					manager.getRepository(Record),
					{ id: instance.recordId },
					{
						requestFormBudgetFillerPositionId: payload.budgetFillerPositionId,
					},
				);
			}
		}

		const history = await this.buildOutgoingHistory(
			instance,
			payload,
			user,
			currentContent,
		);

		if (payload.action !== ERecordWorkflowAction.APPROVE) {
			if (payload.action === ERecordWorkflowAction.SEND_BACK) {
				const definition = instance.record.workflowDefinitionId
					? await this.workflowDefinitionRepository.findByIdWithSteps(
							instance.record.workflowDefinitionId,
							manager,
						)
					: null;
				const isLetterBundle = isLetterBundleContext({
					recordTypeKey: instance.record.recordTypeKey,
					bundleMode: definition?.bundleMode,
					workflowKind: instance.record.workflowKind,
				});

				// Letter-bundle (internal memo): preparer is not a workflow step.
				// Always exit to Adjustment so PUT submit/:id works — never hop.
				if (isLetterBundle) {
					await this.workflowDefinitionService.unlockRecordLinkedDocs(
						manager,
						instance.recordId,
					);
					instance.currentStepDefinitionId = null;
					const { goBackTo: _ignoredHop, ...adjustmentPayload } = payload;
					await this.advanceWorkflowStep(
						manager,
						instance,
						adjustmentPayload,
						null,
						history,
					);
					await this.workflowDefinitionService.remasterFormsAfterStampRollback(
						manager,
						instance.recordId,
					);
					await this.notifyMemoBundleSendBack(
						manager,
						instance,
						user,
						currentStepDef,
					);
					await this.notifyRequestFormDocumentOwnersOfAdjustment(
						manager,
						instance,
						user,
						currentStepDef,
						false,
						payload.comment,
						payload.documentComments,
					);
					await this.requestFormStepDocumentAccessService.sync(
						manager,
						instance.recordId,
					);
					return;
				}

				const sendBack =
					await this.workflowDefinitionRepository.resolveSendBackDefinedStep(
						manager,
						instance.record.unitId,
						instance.record.workflowDefinitionId,
						{
							targetStepKey: currentStepDef.sendBackTargetStepKey,
							targetPositionId: payload.goBackTo,
						},
					);

				if (sendBack) {
					instance.currentStepId = sendBack.currentStepId;
					instance.currentStepDefinitionId = sendBack.currentStepDefinitionId;

					await this.advanceWorkflowStep(
						manager,
						instance,
						{
							...payload,
							goBackTo: sendBack.currentStepId,
						},
						null,
						history,
					);

					// Hop is not to the preparer — keep Prepared By, drop later stamps.
					await this.workflowDefinitionService.rollbackForwardFormStamps(
						manager,
						instance.recordId,
						{
							workflowDefinitionId: instance.record.workflowDefinitionId,
							targetStepDefinitionId: sendBack.currentStepDefinitionId,
						},
					);

					await this.sendWorkflowStepNotification(
						manager,
						instance,
						payload,
						user,
						sendBack.currentStepId,
					);
					await this.requestFormStepDocumentAccessService.sync(
						manager,
						instance.recordId,
					);
					return;
				}
			}

			instance.currentStepDefinitionId = null;
			await this.advanceWorkflowStep(manager, instance, payload, null, history);
			if (payload.action === ERecordWorkflowAction.SEND_BACK) {
				await this.workflowDefinitionService.remasterFormsAfterStampRollback(
					manager,
					instance.recordId,
				);
				await this.notifyRequestFormDocumentOwnersOfAdjustment(
					manager,
					instance,
					user,
					currentStepDef,
					false,
					payload.comment,
					payload.documentComments,
				);
			}
			await this.requestFormStepDocumentAccessService.sync(
				manager,
				instance.recordId,
			);
			return;
		}

		const next = await this.workflowDefinitionRepository.resolveNextDefinedStep(
			manager,
			instance.record.unitId,
			instance.record.workflowDefinitionId,
			instance.currentStepDefinitionId,
		);

		if (!next) {
			if (instance.record.workflowKind === ERecordWorkflowKind.REQUEST_FORM) {
				const definition = instance.record.workflowDefinitionId
					? await this.workflowDefinitionRepository.findByIdWithSteps(
							instance.record.workflowDefinitionId,
							manager,
						)
					: null;

				if (definition && requiresSendToRoCompletion(definition)) {
					throw new BadRequestException(
						"request_form_final_step_requires_send_to_ro",
					);
				}

				await this.finishDefinedWorkflowInstance(
					manager,
					instance,
					user,
					history,
					definition,
				);
				if (definition && dispatchesToReceiversOnCompletion(definition)) {
					await this.dispatchCompletedRequestFormToReceivers(
						manager,
						instance,
						user,
					);
				}
				await this.requestFormStepDocumentAccessService.sync(
					manager,
					instance.recordId,
				);
				return;
			}

			const now = new Date();
			await this.outgoingInstanceRepository.updateInstance(
				manager,
				{
					...instance,
					currentStepId: null,
					currentStepDefinitionId: null,
					status: EOutgoingWorkflowStatus.FINISHED,
					isCurrent: true,
					completedAt: now,
					amharicCompletedAt: await formatEthiopianDateAmharic(now.getTime()),
					completedById: user.employee.position.isDelegate
						? user.employee.position.delegatorId
						: user.employee.position.employeePositionId,
					onReview: false,
					reviewStartDate: null,
					amharicReviewStartDate: null,
				},
				false,
				history,
				instance.recordId,
			);
			await safeSave(
				manager.getRepository(Record),
				{ id: instance.recordId },
				{
					statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
					approvedDate: now,
					amharicApprovedDate: await formatEthiopianDateAmharic(now.getTime()),
				},
			);
			return;
		}

		instance.currentStepId = next.currentStepId;
		instance.currentStepDefinitionId = next.currentStepDefinitionId;

		await this.advanceWorkflowStep(
			manager,
			{
				...instance,
				currentStepDefinitionId: next.currentStepDefinitionId,
			},
			payload,
			next.currentStepId,
			history,
		);
		await this.requestFormStepDocumentAccessService.sync(
			manager,
			instance.recordId,
		);

		await this.sendWorkflowStepNotification(
			manager,
			instance,
			payload,
			user,
			next.currentStepId,
		);
	}

	private async finishDefinedWorkflowInstance(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
		history: OutgoingHistory,
		definition: Pick<
			WorkflowDefinition,
			"completionMode" | "summaryProducerPositionId" | "steps"
		> | null,
	): Promise<void> {
		const now = new Date();
		await this.outgoingInstanceRepository.updateInstance(
			manager,
			{
				...instance,
				currentStepId: null,
				currentStepDefinitionId: null,
				status: EOutgoingWorkflowStatus.FINISHED,
				isCurrent: true,
				completedAt: now,
				amharicCompletedAt: await formatEthiopianDateAmharic(now.getTime()),
				completedById: user.employee.position.isDelegate
					? user.employee.position.delegatorId
					: user.employee.position.employeePositionId,
				onReview: false,
				reviewStartDate: null,
				amharicReviewStartDate: null,
			},
			false,
			history,
			instance.recordId,
		);

		await safeSave(
			manager.getRepository(Record),
			{ id: instance.recordId },
			{
				statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
				approvedDate: now,
				amharicApprovedDate: await formatEthiopianDateAmharic(now.getTime()),
			},
		);

		// Convert stamped DOCX forms → PDF on record attachments + DMS before
		// handoff, so the summary producer receives the finalized PDFs.
		await this.workflowDefinitionService.finalizeRequestFormDocumentsAsPdf(
			manager,
			instance.recordId,
		);

		await this.requestFormDmsHandoffService.shareCompletedFormsIfNeeded(
			manager,
			instance.recordId,
			definition,
		);

		await this.notifySummaryProducerHandoff(
			manager,
			instance,
			user,
			definition,
		);
	}

	private async finalizeParallelRequestFormWorkflow(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
	): Promise<void> {
		const now = new Date();
		await safeSave(
			manager.getRepository(Record),
			{ id: instance.recordId },
			{
				statusKey: RecordStatusLabel[ERecordStatus.APPROVED],
				approvedDate: now,
				amharicApprovedDate: await formatEthiopianDateAmharic(now.getTime()),
			},
		);

		await this.workflowDefinitionService.finalizeRequestFormDocumentsAsPdf(
			manager,
			instance.recordId,
		);

		const definition = instance.record?.workflowDefinitionId
			? await this.workflowDefinitionRepository.findByIdWithSteps(
					instance.record.workflowDefinitionId,
					manager,
				)
			: null;
		await this.requestFormDmsHandoffService.shareCompletedFormsIfNeeded(
			manager,
			instance.recordId,
			definition,
		);
		await this.notifySummaryProducerHandoff(
			manager,
			instance,
			user,
			definition,
		);
	}

	/**
	 * Completes a request-form internal memo by creating inbox entries for the
	 * memo's configured receivers. This intentionally bypasses the RO route,
	 * Record Box submission, and RO notification used by `send_to_ro`.
	 */
	private async dispatchCompletedRequestFormToReceivers(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
	): Promise<void> {
		if (instance.record?.recordTypeKey !== ERecordType.INTERNAL_MEMO) {
			throw new BadRequestException(
				"request_form_dispatch_to_receivers_requires_internal_memo",
			);
		}

		// The final workflow instance has already been completed at this point.
		// Do not use findOneWithOutgoingInstances here: it intentionally requires
		// an active instance and is therefore unsuitable for final dispatch.
		const record = await manager.getRepository(Record).findOne({
			where: {
				id: instance.recordId,
				content: { isCurrent: true },
			},
			relations: {
				content: {
					receiverEmployees: { employeePosition: { employee: true } },
					receiverPositions: true,
					ccs: { employeePosition: { employee: true } },
				},
			},
			select: {
				id: true,
				unitId: true,
				recordTypeKey: true,
				recordPrefixId: true,
				preferredLanguage: true,
				isCustomReferenceNumber: true,
				referenceNumber: true,
				content: {
					id: true,
					isCurrent: true,
					receiverEmployees: {
						id: true,
						employeePositionId: true,
						employeePosition: {
							id: true,
							positionId: true,
							employee: { userId: true },
						},
					},
					receiverPositions: { id: true, positionId: true },
					ccs: {
						id: true,
						employeePositionId: true,
						positionId: true,
						employeePosition: { employee: { userId: true } },
					},
				},
			},
		});
		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		const dispatchUser = {
			positionId: user.employee.position.id,
			employeePositionId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegateeEmployeePositionId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
		};
		await Promise.all([
			this.addRequestFormReceiverViewersOnDispatch(manager, record),
			this.submitInternalMemoToReceivers(record, manager, dispatchUser),
		]);
		await this.emitRecordGeneration(record, manager);
	}

	/**
	 * Request-form final dispatch loads a deliberately minimal record graph. Keep
	 * its viewer creation local and defensive instead of relying on the standard
	 * dispatch helper's full-record assumptions.
	 */
	private async addRequestFormReceiverViewersOnDispatch(
		manager: EntityManager,
		record: Record,
	): Promise<void> {
		const content =
			record.content?.find((item) => item.isCurrent) ?? record.content?.[0];
		const receiverUserIds = (content?.receiverEmployees ?? [])
			.map((receiver) => receiver.employeePosition?.employee?.userId)
			.filter((id): id is string => !!id);
		const receiverPositionIds = (content?.receiverPositions ?? []).map(
			(receiver) => receiver.positionId,
		);
		const ccUserIds = (content?.ccs ?? [])
			.map((cc) => cc.employeePosition?.employee?.userId)
			.filter((id): id is string => !!id);
		const ccPositionIds = (content?.ccs ?? [])
			.map((cc) => cc.positionId)
			.filter((id): id is string => !!id);

		await this.recordViewerRepository.includeUsersAndPositionsAsViewers(
			manager,
			[...new Set([...receiverUserIds, ...ccUserIds])],
			[...new Set([...receiverPositionIds, ...ccPositionIds])],
			ERecordViewerType.RECEIVER,
			record.id,
		);
	}

	private async notifyParallelWorkflowGroups(
		manager: EntityManager,
		sourceInstance: OutgoingInstance,
		instances: OutgoingInstance[],
		user: TCurrentUser,
	): Promise<void> {
		try {
			const notifications = [];
			for (const instance of instances) {
				const scope = instance.id
					? await this.requestFormParallelWorkflowService.getScope(
							manager,
							instance.id,
						)
					: null;
				const reviewNotification = await this.buildWorkflowReviewNotification(
					manager,
					{
						recordId: instance.recordId,
						outgoingInstanceId: instance.id,
						recordTypeKey: sourceInstance.record?.recordTypeKey,
						workflowKind: sourceInstance.record?.workflowKind,
						requestTypeKey: sourceInstance.record?.requestTypeKey,
						subject: sourceInstance.record?.content?.find(
							(content) => content.isCurrent,
						)?.subject,
						fromPosition: user.employee.position.name,
						stepDefinitionId: instance.currentStepDefinitionId,
						documentIds: scope?.documentIds,
						kind: "review",
					},
				);
				notifications.push({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: reviewNotification.subject,
					content: reviewNotification.content,
					metadata: {
						...reviewNotification.metadata,
						...(scope && {
							documentIds: scope.documentIds,
							documentWorkflowIds: scope.documentWorkflowIds,
							mergeKey: scope.mergeKey,
						}),
					},
					positionId: instance.currentStepId,
					itemId: instance.recordId,
					itemType: "Record",
				});
			}
			if (notifications.length) {
				this.sendWorkflowNotifications(manager, notifications);
			}
		} catch (error) {
			this.logger.warn(
				`parallel workflow notification failed: ${
					error instanceof Error ? error.message : String(error)
				}`,
			);
		}
	}

	private async notifySummaryProducerHandoff(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
		definition: Pick<
			WorkflowDefinition,
			"completionMode" | "summaryProducerPositionId"
		> | null,
	): Promise<void> {
		if (
			definition?.completionMode !==
				ERequestFormCompletionMode.HANDOFF_TO_SUMMARY ||
			!definition.summaryProducerPositionId
		) {
			return;
		}

		try {
			const handoffNotification = await this.buildWorkflowReviewNotification(
				manager,
				{
					recordId: instance.recordId,
					outgoingInstanceId: instance.id,
					recordTypeKey: instance.record?.recordTypeKey,
					workflowKind: instance.record?.workflowKind,
					requestTypeKey: instance.record?.requestTypeKey,
					subject: instance.record?.content?.find((c) => c.isCurrent)?.subject,
					fromPosition: user.employee.position.name,
					stepAction: ERequestFormStepAction.HANDOFF_TO_SUMMARY,
					kind: "summary_handoff",
				},
			);

			this.sendWorkflowNotifications(manager, [
				{
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: handoffNotification.subject,
					content: handoffNotification.content,
					metadata: handoffNotification.metadata,
					positionId: definition.summaryProducerPositionId,
					itemId: instance.recordId,
					itemType: "Record",
				},
			]);
		} catch (error) {
			console.error("Error sending summary handoff notification:", error);
		}
	}

	private async assertBudgetFieldsFilled(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
		});
		const hasBudget = links.some(
			(link) =>
				!!link.formFields?.budgetCode?.trim() &&
				!!link.formFields?.budgetAvailabilityCheckedBy?.trim(),
		);
		if (!hasBudget) {
			throw new BadRequestException("budget_fields_required_before_advance");
		}
	}

	private async sendWorkflowStepNotification(
		manager: EntityManager,
		instance: OutgoingInstance,
		payload: InstanceActionDto,
		user: TCurrentUser,
		nextStepId: string | null,
	): Promise<void> {
		try {
			if (payload.action === ERecordWorkflowAction.APPROVE) {
				const reviewNotification = await this.buildWorkflowReviewNotification(
					manager,
					{
						recordId: instance.recordId,
						outgoingInstanceId: instance.id,
						recordTypeKey: instance.record?.recordTypeKey,
						workflowKind: instance.record?.workflowKind,
						requestTypeKey: instance.record?.requestTypeKey,
						subject: instance.record.content?.find((c) => c.isCurrent)?.subject,
						fromPosition: user.employee.position.name,
						stepDefinitionId: instance.currentStepDefinitionId,
						kind: "review",
					},
				);
				this.sendWorkflowNotifications(manager, [
					{
						appKey: "SmartOffice:Record",
						channel: ENotificationChannel.IN_APP,
						subject: reviewNotification.subject,
						content: reviewNotification.content,
						metadata: reviewNotification.metadata,
						positionId: nextStepId,
						itemId: instance.record.id,
						itemType: "Record",
					},
				]);
			} else if (payload.action === ERecordWorkflowAction.SEND_BACK) {
				if (nextStepId) {
					const sendBackNotification =
						await this.buildWorkflowReviewNotification(manager, {
							recordId: instance.recordId,
							outgoingInstanceId: instance.id,
							recordTypeKey: instance.record?.recordTypeKey,
							workflowKind: instance.record?.workflowKind,
							requestTypeKey: instance.record?.requestTypeKey,
							subject:
								instance.record.content?.find((c) => c.isCurrent)?.subject ??
								"",
							fromPosition: user.employee.position.name,
							stepDefinitionId: instance.currentStepDefinitionId,
							kind: "send_back",
						});
					this.sendWorkflowNotifications(manager, [
						{
							appKey: "SmartOffice:Record",
							channel: ENotificationChannel.IN_APP,
							subject: sendBackNotification.subject,
							content: sendBackNotification.content,
							metadata: sendBackNotification.metadata,
							positionId: nextStepId,
							itemId: instance.record.id,
							itemType: "Record",
						},
					]);
				}
			} else if (payload.action === ERecordWorkflowAction.REJECT) {
				const recordForNotification =
					await this.outgoingInstanceRepository.getNotificationForWorkflow(
						manager,
						instance.recordId,
					);
				await this.notificationEventService.sendNotification(
					manager,
					ENotificationEventKey.REJECT_RECORD_TO_RO,
					user.employee.unitId,
					recordForNotification,
				);
			}
		} catch (error) {
			console.error("Error sending notification:", error);
		}
	}

	private async notifyMemoBundleSendBack(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
		currentStepDef: { action?: ERequestFormStepAction | null },
	): Promise<void> {
		try {
			const record = await manager.getRepository(Record).findOne({
				where: { id: instance.recordId },
				select: {
					id: true,
					requestFormMemoPreparerPositionId: true,
					requestFormContributorPositionIds: true,
					recordTypeKey: true,
					workflowKind: true,
					requestTypeKey: true,
				},
			});
			if (!record) return;

			const sendBackNotification = await this.buildWorkflowReviewNotification(
				manager,
				{
					recordId: record.id,
					outgoingInstanceId: instance.id,
					recordTypeKey: record.recordTypeKey,
					workflowKind: record.workflowKind,
					requestTypeKey: record.requestTypeKey,
					subject:
						instance.record.content?.find((c) => c.isCurrent)?.subject ?? "",
					fromPosition: user.employee.position.name,
					stepAction: currentStepDef.action ?? null,
					kind: "send_back",
				},
			);

			const positionIds: string[] = [];
			if (record.requestFormMemoPreparerPositionId) {
				positionIds.push(record.requestFormMemoPreparerPositionId);
			}

			const isCheckerSendBack =
				currentStepDef.action === ERequestFormStepAction.STAMP_CHECKED ||
				currentStepDef.action === ERequestFormStepAction.VALIDATE;
			if (
				isCheckerSendBack &&
				record.requestFormContributorPositionIds?.length
			) {
				for (const contributorId of record.requestFormContributorPositionIds) {
					if (!positionIds.includes(contributorId)) {
						positionIds.push(contributorId);
					}
				}
			}

			for (const positionId of positionIds) {
				this.sendWorkflowNotifications(manager, [
					{
						appKey: "SmartOffice:Record",
						channel: ENotificationChannel.IN_APP,
						subject: sendBackNotification.subject,
						content: sendBackNotification.content,
						metadata: sendBackNotification.metadata,
						positionId,
						itemId: record.id,
						itemType: "Record",
					},
				]);
			}
		} catch (error) {
			console.error("Error sending memo bundle send-back notification:", error);
		}
	}

	/**
	 * A request form can contain documents created by different employees. On a
	 * final adjustment, notify each linked document's DMS owner directly rather
	 * than assuming the record initiator or a workflow position owns every form.
	 */
	private async notifyRequestFormDocumentOwnersOfAdjustment(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
		currentStepDef?: {
			id?: string | null;
			action?: ERequestFormStepAction | null;
		},
		isRejection = false,
		comment?: string | null,
		documentComments?: RequestFormDocumentCommentDto[] | null,
	): Promise<void> {
		try {
			const links = await manager.getRepository(RecordDmsLink).find({
				where: { recordId: instance.recordId },
				select: { documentId: true },
			});
			const documentIds = [
				...new Set(links.map((link) => link.documentId).filter(Boolean)),
			];
			if (!documentIds.length) return;

			const documents = await manager.getRepository(Document).find({
				where: { id: In(documentIds) },
				relations: { initiator: true },
				select: {
					id: true,
					name: true,
					initiatorId: true,
					userId: true,
					initiator: { id: true },
				},
			});

			const record = await manager.getRepository(Record).findOne({
				where: { id: instance.recordId },
				select: {
					id: true,
					requestFormMemoPreparerPositionId: true,
					requestFormContributorPositionIds: true,
				},
			});

			const actorPositionId =
				user.employee?.position?.id ??
				user.employee?.position?.employeePositionId;
			const actorPositionName = user.employee?.position?.name;
			const defaultComment = comment?.trim();
			const formSubject =
				instance.record?.content?.find((c) => c.isCurrent)?.subject ??
				"Request Form";

			const docCommentMap = new Map<string, string>();
			if (documentComments?.length) {
				for (const item of documentComments) {
					if (item.documentId && item.comment?.trim()) {
						docCommentMap.set(item.documentId, item.comment.trim());
					}
				}
			}

			const notificationsToSend: Array<{
				employeePositionId: string;
				subject: LocaleValidationDto;
				content: LocaleValidationDto;
			}> = [];

			const notifiedPositionIds = new Set<string>();

			// 1. Notify each document's creator/owner with a targeted message naming their specific document & comment
			for (const document of documents) {
				let ownerPositionId =
					document.initiator?.id ?? document.initiatorId ?? null;
				if (!ownerPositionId && document.userId) {
					const empPos = await manager.getRepository(EmployeePosition).findOne({
						where: {
							employee: { userId: document.userId },
							isCurrent: true,
						},
						select: { id: true },
					});
					ownerPositionId = empPos?.id ?? null;
				}

				if (
					!ownerPositionId ||
					ownerPositionId === actorPositionId ||
					notifiedPositionIds.has(ownerPositionId)
				) {
					continue;
				}

				notifiedPositionIds.add(ownerPositionId);

				const docNameEn = document.name?.en || formSubject;
				const docNameAm = document.name?.am || document.name?.en || formSubject;
				const docSpecificComment =
					docCommentMap.get(document.id) ?? defaultComment;

				let subject: LocaleValidationDto;
				let content: LocaleValidationDto;

				if (isRejection) {
					subject = {
						en: `Document Rejected: "${docNameEn}"`,
						am: `የመጠየቂያ ሰነድ ተቀባይነት አላገኘም፡ "${docNameAm}"`,
					};
					content = {
						en: `Your document "${docNameEn}" was rejected by ${
							actorPositionName?.en ?? "reviewer"
						}.${docSpecificComment ? ` Reason: ${docSpecificComment}` : ""}`,
						am: `መጠየቂያ ሰነድዎ "${docNameAm}" በ${
							actorPositionName?.am ?? "ገምጋሚ"
						} ተቀባይነት አላገኘም።${docSpecificComment ? ` ምክንያት፡ ${docSpecificComment}` : ""}`,
					};
				} else {
					subject = {
						en: `Adjustment Requested for Document: "${docNameEn}"`,
						am: `ለመጠየቂያ ሰነድ ማስተካከያ ተጠይቋል፡ "${docNameAm}"`,
					};
					content = {
						en: `An adjustment was requested by ${
							actorPositionName?.en ?? "reviewer"
						} for your document "${docNameEn}".${
							docSpecificComment
								? ` Reason: ${docSpecificComment}`
								: " Please review and update."
						}`,
						am: `በ${
							actorPositionName?.am ?? "ገምጋሚ"
						} ለመጠየቂያ ሰነድዎ "${docNameAm}" ማስተካከያ ተጠይቋል።${
							docSpecificComment
								? ` ምክንያት፡ ${docSpecificComment}`
								: " እባክዎን ይመልከቱ።"
						}`,
					};
				}

				notificationsToSend.push({
					employeePositionId: ownerPositionId,
					subject,
					content,
				});
			}

			// 2. Notify Memo Preparer and Contributors if not already notified
			const otherPositionIds = new Set<string>();
			if (record?.requestFormMemoPreparerPositionId) {
				otherPositionIds.add(record.requestFormMemoPreparerPositionId);
			}
			if (record?.requestFormContributorPositionIds?.length) {
				for (const contribId of record.requestFormContributorPositionIds) {
					otherPositionIds.add(contribId);
				}
			}

			for (const posId of otherPositionIds) {
				if (posId === actorPositionId || notifiedPositionIds.has(posId)) {
					continue;
				}
				notifiedPositionIds.add(posId);

				let subject: LocaleValidationDto;
				let content: LocaleValidationDto;

				if (isRejection) {
					subject = {
						en: `Form Rejected: "${formSubject}"`,
						am: `የመጠየቂያ ፎርም ተቀባይነት አላገኘም፡ "${formSubject}"`,
					};
					content = {
						en: `The form "${formSubject}" was rejected by ${
							actorPositionName?.en ?? "reviewer"
						}.${defaultComment ? ` Reason: ${defaultComment}` : ""}`,
						am: `የመጠየቂያ ፎርም "${formSubject}" በ${
							actorPositionName?.am ?? "ገምጋሚ"
						} ተቀባይነት አላገኘም።${defaultComment ? ` ምክንያት፡ ${defaultComment}` : ""}`,
					};
				} else {
					subject = {
						en: `Adjustment Requested for Form: "${formSubject}"`,
						am: `ለመጠየቂያ ፎርም ማስተካከያ ተጠይቋል፡ "${formSubject}"`,
					};
					content = {
						en: `An adjustment was requested by ${
							actorPositionName?.en ?? "reviewer"
						} for form "${formSubject}".${
							defaultComment
								? ` Reason: ${defaultComment}`
								: " Please review and update."
						}`,
						am: `በ${
							actorPositionName?.am ?? "ገምጋሚ"
						} ለመጠየቂያ ፎርም "${formSubject}" ማስተካከያ ተጠይቋል።${
							defaultComment ? ` ምክንያት፡ ${defaultComment}` : " እባክዎን ይመልከቱ።"
						}`,
					};
				}

				notificationsToSend.push({
					employeePositionId: posId,
					subject,
					content,
				});
			}

			if (!notificationsToSend.length) return;

			this.sendWorkflowNotifications(
				manager,
				notificationsToSend.map((n) => ({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: n.subject,
					content: n.content,
					metadata: {
						recordId: instance.recordId,
						outgoingInstanceId: instance.id,
						action: isRejection ? "reject" : "send_back",
						stepDefinitionId: currentStepDef?.id ?? null,
						stepAction: currentStepDef?.action ?? null,
					},
					employeePositionId: n.employeePositionId,
					itemId: instance.recordId,
					itemType: "Record",
				})),
			);
		} catch (error) {
			this.logger.warn(
				`request-form adjustment/rejection owner notification failed: ${
					error instanceof Error ? error.message : String(error)
				}`,
			);
		}
	}

	private guardWorkflowAction(action: ERecordWorkflowAction): void {
		if (
			action === ERecordWorkflowAction.DISPATCHED ||
			action === ERecordWorkflowAction.SEND_TO_RO ||
			action === ERecordWorkflowAction.SEND_BACK_BY_RO
		) {
			throw new BadRequestException("actions_not_allowed");
		}
	}

	private async loadAndValidateInstance(
		manager: EntityManager,
		instanceId: string,
		user: TCurrentUser,
	): Promise<{
		instance: OutgoingInstance;
		position: Position;
		currentContent: RecordContent;
	}> {
		const instance =
			await this.outgoingInstanceRepository.getWorkflowByInstanceIdWithContent(
				instanceId,
				manager,
			);

		if (!instance) throw new BadRequestException("instance_not_found");
		if (instance.status !== EOutgoingWorkflowStatus.ACTIVE)
			throw new BadRequestException("instance_not_active");

		const isParallelDocumentGroup =
			await this.requestFormParallelWorkflowService.isParallelInstance(
				manager,
				instanceId,
			);
		if (
			instance.record?.workflowKind === ERecordWorkflowKind.REQUEST_FORM &&
			!isParallelDocumentGroup
		) {
			await this.syncRequestFormStepContext(manager, instance);
		}

		const stepPositionId =
			instance.record?.workflowKind === ERecordWorkflowKind.REQUEST_FORM &&
			instance.currentStepDefinitionId
				? ((
						await this.workflowDefinitionRepository.getStepById(
							instance.currentStepDefinitionId,
							manager,
						)
					)?.positionId ?? instance.currentStepId)
				: instance.currentStepId;

		if (stepPositionId !== user.employee.position.id)
			throw new BadRequestException("user_not_in_current_position");

		const position =
			await this.outgoingInstanceRepository.getPositionForWorkflow(
				stepPositionId,
				manager,
			);

		const currentContent = instance.record.content?.find((c) => c.isCurrent);

		return { instance, position, currentContent };
	}

	private async buildOutgoingHistory(
		instance: OutgoingInstance,
		payload: InstanceActionDto,
		user: TCurrentUser,
		currentContent: RecordContent,
	): Promise<OutgoingHistory> {
		return {
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			action: payload.action,
			employeePositionId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegatorEmployeePositionId: user?.employee?.position?.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
			positionId: user.employee.position.id,
			comment: payload.comment,
			isCurrent: true,
			recordContentId: currentContent?.id,
			outgoingInstanceId: instance.id,
			isWithDelegation: user.employee.position.isDelegate,
			recordId: instance.recordId,
			version: currentContent?.version,
			amharicReviewStartDate: instance.amharicReviewStartDate,
			reviewStartDate: instance.reviewStartDate,
		};
	}

	private async advanceWorkflowStep(
		manager: EntityManager,
		instance: OutgoingInstance,
		payload: InstanceActionDto,
		nextStepId: string | null,
		history: OutgoingHistory,
	): Promise<void> {
		const isOnAdjustment =
			payload.action === ERecordWorkflowAction.SEND_BACK && !payload.goBackTo;

		if (payload.action === ERecordWorkflowAction.APPROVE) {
			if (nextStepId) {
				await this.outgoingInstanceRepository.updateLatestTagForOutgoingHistory(
					manager,
					nextStepId,
					instance.recordId,
				);
			}

			await this.recordViewerRepository.includeApproverAsViewer(
				manager,
				[nextStepId],
				ERecordViewerType.APPROVER,
				instance.recordId,
			);
		}

		if (
			payload.action === ERecordWorkflowAction.SEND_BACK &&
			payload.goBackTo
		) {
			await this.recordViewerRepository.includeApproverAsViewer(
				manager,
				[payload.goBackTo],
				ERecordViewerType.APPROVER,
				instance.recordId,
			);
		}

		await this.outgoingInstanceRepository.updateInstance(
			manager,
			{
				...instance,
				onReview: false,
				reviewStartDate: null,
				amharicReviewStartDate: null,
				status:
					payload.action === ERecordWorkflowAction.REJECT || isOnAdjustment
						? EOutgoingWorkflowStatus.FINISHED
						: undefined,
				isCurrent:
					payload.action === ERecordWorkflowAction.APPROVE ||
					(payload.action === ERecordWorkflowAction.SEND_BACK &&
						!!payload.goBackTo),
				currentStepId:
					payload.action === ERecordWorkflowAction.APPROVE
						? nextStepId
						: payload.action === ERecordWorkflowAction.SEND_BACK
							? payload.goBackTo
							: null,
				currentStepDefinitionId: instance.currentStepDefinitionId ?? null,
			},
			false,
			history,
			instance.recordId,
		);
	}

	/**
	 * Repair request-form instances where currentStepId drifted (e.g. legacy
	 * parent-position hop) so it matches the active step definition position.
	 */
	async syncRequestFormStepContext(
		manager: EntityManager,
		instance: OutgoingInstance,
	): Promise<void> {
		return this.ensureRequestFormStepContext(manager, instance);
	}

	/**
	 * Request-form workflows end on send-to-ro: apply the last step form stamp
	 * (e.g. Approved By) before the standard RO dispatch flow runs.
	 */
	private async completeRequestFormFinalStepOnSendToRo(
		manager: EntityManager,
		recordId: string,
		user: TCurrentUser,
	): Promise<boolean> {
		const record = await manager.getRepository(Record).findOne({
			where: { id: recordId },
			select: {
				id: true,
				workflowKind: true,
				workflowDefinitionId: true,
				unitId: true,
			},
		});
		if (
			!record ||
			record.workflowKind !== ERecordWorkflowKind.REQUEST_FORM ||
			!record.workflowDefinitionId
		) {
			return false;
		}

		const definition =
			await this.workflowDefinitionRepository.findByIdWithSteps(
				record.workflowDefinitionId,
				manager,
			);
		if (!definition || !requiresSendToRoCompletion(definition)) {
			throw new BadRequestException("request_form_send_to_ro_not_allowed");
		}

		const instance = await manager.getRepository(OutgoingInstance).findOne({
			where: { recordId, isCurrent: true },
			relations: { record: true, currentStepDefinition: true },
		});
		if (!instance) {
			throw new BadRequestException("instance_not_found");
		}
		if (instance.status !== EOutgoingWorkflowStatus.ACTIVE) {
			throw new BadRequestException("instance_not_active");
		}

		if (
			await this.requestFormParallelWorkflowService.isParallelInstance(
				manager,
				instance.id,
			)
		) {
			const currentContent = await manager
				.getRepository(RecordContent)
				.findOne({
					where: { recordId, isCurrent: true },
					select: { id: true, version: true },
				});
			if (!currentContent) {
				throw new BadRequestException("record_content_not_found");
			}

			const result = await this.requestFormParallelWorkflowService.advance(
				manager,
				{
					action: ERecordWorkflowAction.APPROVE,
					instanceId: instance.id,
				},
				user,
				currentContent.id,
				currentContent.version,
			);

			if (result.checkerLetterAssets) {
				await this.applyCheckerLetterSignatureOnCheck(manager, {
					recordId: instance.recordId,
					user,
					signatureId: result.checkerLetterAssets.signatureId,
					stampId: result.checkerLetterAssets.stampId,
				});
			}

			if (!result.allCompleted) {
				// `advance` has already persisted the next document-specific group
				// (for example, Settlement -> Finance).  Throwing here aborts the
				// surrounding dispatch transaction and rolls that group back, leaving
				// the settlement stuck after the summary step.  Stop RO dispatch but
				// commit the workflow advance instead.
				if (result.createdInstances?.length) {
					await this.notifyParallelWorkflowGroups(
						manager,
						instance,
						result.createdInstances,
						user,
					);
				}
				return true;
			}

			await this.workflowDefinitionService.finalizeRequestFormDocumentsAsPdf(
				manager,
				recordId,
			);

			await this.requestFormDmsHandoffService.shareCompletedFormsIfNeeded(
				manager,
				instance.recordId,
				definition,
			);
			await this.notifySummaryProducerHandoff(
				manager,
				instance,
				user,
				definition,
			);

			// `advance` closes the last parallel group. The normal RO/dispatch
			// handlers immediately below still need that instance to create their
			// dispatch history and finish the record, and query it by `isCurrent`.
			// Keep this already-finished instance current until the caller performs
			// the standard dispatch completion in the same transaction.
			await manager
				.getRepository(OutgoingInstance)
				.update({ id: instance.id }, { isCurrent: true });

			return false;
		}

		await this.syncRequestFormStepContext(manager, instance);

		const stepDef =
			(instance.currentStepDefinitionId
				? await this.workflowDefinitionRepository.getStepById(
						instance.currentStepDefinitionId,
						manager,
					)
				: null) ?? instance.currentStepDefinition;
		if (!stepDef) {
			throw new BadRequestException("current_step_definition_not_found");
		}

		if (user.employee.position.id !== stepDef.positionId) {
			throw new BadRequestException("user_not_in_current_position");
		}

		const next = await this.workflowDefinitionRepository.resolveNextDefinedStep(
			manager,
			record.unitId,
			record.workflowDefinitionId,
			stepDef.id,
		);
		if (next) {
			throw new BadRequestException(
				"request_form_send_to_ro_before_final_step",
			);
		}

		if (stepDef.action === ERequestFormStepAction.FILL_BUDGET) {
			await this.assertBudgetFieldsFilled(manager, recordId);
		}

		await this.workflowDefinitionService.applyStepSignatureIfNeeded(manager, {
			recordId,
			stepAction: stepDef.action,
			signatureSlot: stepDef.signatureSlot,
			stepKey: stepDef.key,
			user,
			outgoingInstanceId: instance.id,
			workflowStepDefinitionId: stepDef.id,
		});

		await this.workflowDefinitionService.finalizeRequestFormDocumentsAsPdf(
			manager,
			recordId,
		);
		return false;
	}

	private async ensureRequestFormStepContext(
		manager: EntityManager,
		instance: OutgoingInstance,
	): Promise<void> {
		const definitionId = instance.record?.workflowDefinitionId;
		if (
			instance.record?.workflowKind !== ERecordWorkflowKind.REQUEST_FORM ||
			!definitionId
		) {
			return;
		}

		if (!instance.currentStepDefinitionId) {
			const definition =
				await this.workflowDefinitionRepository.findByIdWithSteps(
					definitionId,
					manager,
				);
			const byPosition = definition?.steps?.find(
				(step) => step.positionId === instance.currentStepId,
			);
			if (byPosition) {
				instance.currentStepDefinitionId = byPosition.id;
				return;
			}
			const initial =
				await this.workflowDefinitionRepository.resolveInitialDefinedStep(
					manager,
					instance.record.unitId,
					definitionId,
				);
			instance.currentStepDefinitionId = initial.currentStepDefinitionId;
			instance.currentStepId = initial.currentStepId;
			return;
		}

		const stepDef =
			(await this.workflowDefinitionRepository.getStepById(
				instance.currentStepDefinitionId,
				manager,
			)) ?? instance.currentStepDefinition;

		if (!stepDef || instance.currentStepId === stepDef.positionId) {
			return;
		}

		const definition =
			await this.workflowDefinitionRepository.findByIdWithSteps(
				definitionId,
				manager,
			);
		const steps = [...(definition?.steps ?? [])].sort(
			(a, b) => a.stepOrder - b.stepOrder,
		);
		const matchingStep = steps.find(
			(step) => step.positionId === instance.currentStepId,
		);

		if (matchingStep && matchingStep.id !== stepDef.id) {
			if (matchingStep.stepOrder > stepDef.stepOrder) {
				// currentStepId already at a later step (e.g. Deputy on fill_budget)
				// but currentStepDefinitionId still on an earlier step.
				instance.currentStepDefinitionId = matchingStep.id;
				await safeSave(
					manager.getRepository(OutgoingInstance),
					{ id: instance.id },
					{ currentStepDefinitionId: matchingStep.id },
				);
				return;
			}

			instance.currentStepId = stepDef.positionId;
			await safeSave(
				manager.getRepository(OutgoingInstance),
				{ id: instance.id },
				{ currentStepId: stepDef.positionId },
			);
			return;
		}

		const stepPosition = await manager.getRepository(Position).findOne({
			where: { id: stepDef.positionId },
			select: { id: true, parentPositionId: true },
		});

		// Legacy parent-position hop: currentStepId jumped to the parent while
		// currentStepDefinitionId stayed on the completed step — advance instead
		// of snapping back (which blocks the next approver and fill-budget).
		if (stepPosition?.parentPositionId === instance.currentStepId) {
			const next =
				await this.workflowDefinitionRepository.resolveNextDefinedStep(
					manager,
					instance.record.unitId,
					definitionId,
					instance.currentStepDefinitionId,
				);
			if (next) {
				instance.currentStepId = next.currentStepId;
				instance.currentStepDefinitionId = next.currentStepDefinitionId;
				await safeSave(
					manager.getRepository(OutgoingInstance),
					{ id: instance.id },
					{
						currentStepId: next.currentStepId,
						currentStepDefinitionId: next.currentStepDefinitionId,
					},
				);
				return;
			}
		}

		instance.currentStepId = stepDef.positionId;
		await safeSave(
			manager.getRepository(OutgoingInstance),
			{ id: instance.id },
			{ currentStepId: stepDef.positionId },
		);
	}

	private createBypassNotification(
		subject: string,
		positionName: LocaleValidationDto,
	) {
		return {
			am: `ደብዳቤ ከ${positionName?.am} ጉዳዩ፡ "${subject}" ደረጃዎን ዘሎ ለከፍተኛ አካል ቀርቧል። (ለመረጃ ብቻ)`,
			en: `A record from ${positionName?.en} with subject '${subject}' bypassed your level and went directly to the next approver. (For your awareness)`,
		};
	}

	async canSkipLevel(user: TCurrentUser): Promise<{ canSkipLevel: boolean }> {
		const canSkip =
			await this.outgoingInstanceRepository.canSkipOneLevelForPosition(
				user.employee.position.id,
				user.employee.unitId,
			);
		return { canSkipLevel: canSkip };
	}

	async sendToRO(recordId: string, payload: SendToRoDto, user: TCurrentUser) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const update: { recordPrefixId: string; isWithTeamSignature?: boolean } =
				{
					recordPrefixId: payload.recordPrefixId,
				};
			if (payload.isWithTeamSignature !== undefined) {
				update.isWithTeamSignature = payload.isWithTeamSignature;
			}
			await safeSave(
				qr.manager.getRepository(Record),
				{ id: recordId },
				update,
			);
			return await this.sendToROFromParent(qr.manager, recordId, payload, user);
		});
	}

	async createInstance(
		manager: EntityManager,
		payload: { currentPositionId?: string; recordId: string },
	) {
		return await this.outgoingInstanceRepository.createInstanceWithInvalidatingHistory(
			manager,
			payload,
		);
	}

	async sendToROFromParent(
		manager: EntityManager,
		recordId: string,
		payload: SendToRoDto,
		user: TCurrentUser,
	) {
		if (
			await this.completeRequestFormFinalStepOnSendToRo(manager, recordId, user)
		) {
			return;
		}

		const userContext = {
			employeePositionId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegateeEmployeePositionId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
			isDelegate: user.employee.position.isDelegate,
			positionId: user.employee.position.id,
			delegatorEmployeePositionId: user?.employee?.position?.delegatorId,
			positionName: user.employee.position.name,
		};

		await this.handleRecordSubmissionCommon(
			manager,
			recordId,
			userContext,
			undefined, // no recordMetadata
			payload, // pass as payload parameter
		);
	}

	async handleRecordSubmissionCommon(
		manager: EntityManager,
		recordId: string,
		userContext: {
			employeePositionId: string;
			delegateeEmployeePositionId: string;
			isDelegate: boolean;
			positionId: string;
			delegatorEmployeePositionId?: string;
			positionName?: LocaleValidationDto;
		},
		recordMetadata?: TRecordMetadata,
		payload?: SendToRoDto,
	) {
		// Create workflow instance if recordMetadata is provided (coming from team members)
		if (recordMetadata) {
			await this.outgoingInstanceRepository.createInstanceWithInvalidatingHistory(
				manager,
				{
					currentPositionId: null,
					recordId: recordId,
				},
			);
		}

		const record = await this.recordRepository.findOneWithOutgoingInstances(
			manager,
			recordId,
			userContext.positionId,
		);
		// Update instance record with appropriate payload
		const updatePayload = recordMetadata || payload;
		if (updatePayload) {
			await this.updateInstanceRecord(
				{
					employeePositionId: userContext.employeePositionId,
					isDelegate: userContext.isDelegate,
					positionId: userContext.positionId,
					delegatorEmployeePositionId: userContext.delegatorEmployeePositionId,
				},
				updatePayload,
				record,
				manager,
			);
		}

		await this.attachStampAndSignRecord(
			manager,
			{
				employeePositionId: userContext.employeePositionId,
				isDelegate: userContext.isDelegate,
				positionId: userContext.positionId,
				delegatorEmployeePositionId: userContext.delegatorEmployeePositionId,
			},
			record,
			recordMetadata || payload,
		);

		const [recordForNotification, roPositions] = await Promise.all([
			this.outgoingInstanceRepository.getNotificationForWorkflow(
				manager,
				recordId,
			),
			this.outgoingInstanceRepository.getROPosition([record.unitId]),
		]);

		// Attach stamp if recordMetadata is provided (coming from team members)
		if (recordMetadata && record.content?.[0]) {
			await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
				manager,
				userContext.employeePositionId,
				userContext.isDelegate,
				record.content?.find((c) => c.isCurrent)?.id,
				record.metadata.approverSignatureId,
				record.content?.find((c) => c.isCurrent)?.version,
			);
		}

		await this.dispatchFromApprover(
			record,
			manager,
			{
				positionId: userContext.positionId,
				employeePositionId: userContext.employeePositionId,
				delegateeEmployeePositionId: userContext.delegatorEmployeePositionId,
			},
			roPositions,
			recordForNotification,
		);

		await this.emitRecordGeneration(record, manager);

		await this.sendNotification(
			roPositions,
			record,
			userContext.positionName || recordMetadata?.positionName,
		);
	}

	async sendNotification(
		roPositions: Position[],
		record: Record,
		positionName: LocaleValidationDto,
	) {
		try {
			await this.notificationService.sendNotification(
				roPositions.map((pos) => ({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: this.createApprovalNotification(
						record.content?.[0]?.subject,
						positionName,
					),
					content: this.createApprovalNotification(
						record.content?.[0]?.subject,
						positionName,
					),
					metadata: {
						recordType: record.recordTypeKey,
						route: "Outgoing:RO",
					},
					positionId: pos.id,
					itemId: record.id,
					itemType: "Record",
				})),
			);
		} catch (error) {
			console.error("Error sending notification for RO:", error);
		}
	}

	async emitRecordGeneration(record: Record, manager: EntityManager) {
		await this.recordRepository.flagRecordGenerationStart(record.id, manager);
		this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
			recordId: record.id,
			key: ERecordGenerationPoint.WITH_SIGNATURE_AND_STAMP,
		});
	}

	async updateInstanceRecord(
		user: {
			employeePositionId: string;
			positionId: string;
			isDelegate: boolean;
			delegatorEmployeePositionId?: string;
		},
		payload: SendToRoDto,
		record: Record,
		manager: EntityManager,
	) {
		const history: OutgoingHistory = {
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			action: ERecordWorkflowAction.SEND_TO_RO,
			employeePositionId:
				user.delegatorEmployeePositionId ?? user.employeePositionId,
			positionId: user.positionId,
			comment: payload.comment,
			isCurrent: true,
			recordContentId: record.content?.find((c) => c.isCurrent)?.id,
			outgoingInstanceId: record.outgoingInstances[0].id,
			recordId: record.id,
			isWithDelegation: user.isDelegate,
			delegatorEmployeePositionId: user?.delegatorEmployeePositionId,
			version: record.content?.find((c) => c.isCurrent)?.version,
		};

		const now = new Date();
		await this.outgoingInstanceRepository.updateInstance(
			manager,
			{
				currentStepId: null,
				currentStepDefinitionId: null,
				status: EOutgoingWorkflowStatus.FINISHED,
				recordId: record.id,
				isCurrent: true,
				id: record.outgoingInstances[0].id,
				completedAt: now,
				amharicCompletedAt: await formatEthiopianDateAmharic(now.getTime()),
				completedById: user.employeePositionId,
			},
			true,
			history,
			record.id,
		);
	}

	async attachStampAndSignRecord(
		manager: EntityManager,
		user: {
			employeePositionId: string;
			positionId: string;
			isDelegate: boolean;
			delegatorEmployeePositionId?: string;
		},
		record: Record,
		payload: SendToRoDto,
	) {
		const letterSign = this.resolveRequestFormLetterSignPayload(
			record,
			payload,
		);

		// Checker assets were already applied to the letter at STAMP_CHECKED.
		if (letterSign.useCheckerAssets) {
			return;
		}

		if (letterSign.stampId) {
			await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
				manager,
				user.employeePositionId,
				user.isDelegate,
				record.content?.find((c) => c.isCurrent)?.id,
				letterSign.stampId,
				record.content?.find((c) => c.isCurrent)?.version,
			);
		} else {
			await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
				manager,
				user.employeePositionId,
				user.isDelegate,
				record.content?.find((c) => c.isCurrent)?.id,
				payload?.stampId,
				record.content?.find((c) => c.isCurrent)?.version,
			);
		}

		await this.recordCollaboratorRepository.signRecord(manager, {
			recordId: record.id,
			signatureId: letterSign.signatureId,
			recordContentId: record.content?.find((c) => c.isCurrent)?.id,
			version: record.content?.find((c) => c.isCurrent)?.version,
			delegatorId: user?.delegatorEmployeePositionId,
		});
	}

	/**
	 * Request-form cover letters are signed by the checker (Checked By).
	 * Apply signature/teeter to the letter and regenerate PDF at check time
	 * (not only on later send-to-RO).
	 */
	async applyCheckerLetterSignatureOnCheck(
		manager: EntityManager,
		payload: {
			recordId: string;
			user: TCurrentUser;
			signatureId: string;
			stampId?: string | null;
		},
	): Promise<void> {
		const content = await manager.getRepository(RecordContent).findOne({
			where: { recordId: payload.recordId, isCurrent: true },
			select: { id: true, version: true },
		});
		if (!content?.id) {
			return;
		}

		const record = await manager.getRepository(Record).findOne({
			where: { id: payload.recordId },
			select: {
				id: true,
				preferredLanguage: true,
			},
			relations: {
				unit: { configuration: true },
			},
		});

		const employeePositionId = payload.user.employee.position.isDelegate
			? payload.user.employee.position.delegatorId
			: payload.user.employee.position.employeePositionId;
		const isDelegate = !!payload.user.employee.position.isDelegate;

		if (payload.stampId) {
			await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
				manager,
				employeePositionId,
				isDelegate,
				content.id,
				payload.stampId,
				content.version,
			);
		}

		await this.recordCollaboratorRepository.signRecord(manager, {
			recordId: payload.recordId,
			signatureId: payload.signatureId,
			recordContentId: content.id,
			version: content.version,
			delegatorId: isDelegate
				? payload.user.employee.position.employeePositionId
				: undefined,
		});

		// Letter PDF date comes from content.date until dispatchedDate exists.
		const now = new Date();
		const canRecordDateHaveTime =
			record?.unit?.configuration?.canRecordDateHaveTime ?? true;
		const preferredLanguage = record?.preferredLanguage ?? "am";
		const letterDate =
			preferredLanguage === "am"
				? await formatEthiopianDateAmharic(
						now.getTime(),
						!canRecordDateHaveTime,
					)
				: now.toLocaleDateString(preferredLanguage, {
						year: "numeric",
						month: "long",
						day: "numeric",
						...(canRecordDateHaveTime && {
							hour: "2-digit",
							minute: "2-digit",
						}),
						timeZone: "Africa/Addis_Ababa",
					});
		await safeSave(
			manager.getRepository(RecordContent),
			{ id: content.id },
			{ date: letterDate },
		);

		await this.recordRepository.flagRecordGenerationStart(
			payload.recordId,
			manager,
		);
		this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
			recordId: payload.recordId,
			key: ERecordGenerationPoint.WITH_SIGNATURE_AND_STAMP,
		});
	}

	/**
	 * Request-form cover letters are signed by the checker (Checked By), not the
	 * send-to-RO actor. Checker assets are stored on record metadata at STAMP_CHECKED
	 * and applied to the letter PDF at check time.
	 */
	private resolveRequestFormLetterSignPayload(
		record: Record,
		payload: SendToRoDto,
	): {
		signatureId: string;
		stampId?: string;
		useCheckerAssets: boolean;
	} {
		const isRequestForm =
			record.workflowKind === ERecordWorkflowKind.REQUEST_FORM;
		const checkerSignatureId = record.metadata?.requestFormLetterSignatureId;
		const checkerStampId = record.metadata?.requestFormLetterStampId;

		if (isRequestForm && checkerSignatureId) {
			return {
				signatureId: checkerSignatureId,
				stampId: checkerStampId,
				useCheckerAssets: true,
			};
		}

		return {
			signatureId: payload.signatureId,
			stampId: payload.stampId,
			useCheckerAssets: false,
		};
	}

	async dispatchFromApprover(
		record: Record,
		manager: EntityManager,
		user: {
			positionId: string;
			employeePositionId: string;
			delegateeEmployeePositionId: string;
		},
		roPositions: Position[],
		recordForNotification: Record,
	) {
		if (
			record.recordTypeKey === ERecordType.EXTERNAL ||
			record.recordTypeKey === ERecordType.BANK ||
			record.recordTypeKey === ERecordType.BRANCH
		) {
			await this.handleExternalRecordDispatch(
				manager,
				record,
				roPositions,
				recordForNotification,
			);
		}

		if (record.recordTypeKey === ERecordType.INTERNAL) {
			await this.handleInternalRecordDispatch(
				manager,
				record,
				roPositions,
				recordForNotification,
			);
		}
		if (record.recordTypeKey === ERecordType.INTERNAL_MEMO) {
			await this.dispatchInternalMemoRecord(record, manager, user);
		}
	}

	private async dispatchInternalMemoRecord(
		record: Record,
		manager: EntityManager,
		user: {
			positionId: string;
			employeePositionId: string;
			delegateeEmployeePositionId: string;
		},
	) {
		await Promise.all([
			this.recordBoxRepository.addRecordViewersOnDispatch(record, manager),
			this.submitInternalMemoToReceivers(record, manager, user),
		]);
	}

	private async submitInternalMemoToReceivers(
		record: Record,
		manager: EntityManager,
		user: {
			positionId: string;
			employeePositionId: string;
			delegateeEmployeePositionId: string;
		},
	): Promise<void> {
		const content =
			record.content?.find((item) => item.isCurrent) ?? record.content?.[0];
		await this.outgoingInstanceRepository.submitInternalMemo(
			manager,
			record.id,
			(content?.receiverEmployees ?? []).map((receiver) => ({
				id: receiver.employeePosition.id,
				positionId: receiver.employeePosition.positionId,
			})),
			content?.receiverPositions ?? [],
			record.unitId,
			user.delegateeEmployeePositionId,
			record.recordPrefixId,
			user.employeePositionId,
			user.positionId,
			record.preferredLanguage,
			record.isCustomReferenceNumber,
			record.referenceNumber,
		);
	}

	private async handleInternalRecordDispatch(
		manager: EntityManager,
		record: Record,
		roPositions: Position[],
		recordForNotification: Record,
	) {
		await Promise.all([
			this.outgoingInstanceRepository.submitInternalRecordToRecordBox(
				manager,
				record.id,
				record.unitId,
			),
			this.recordViewerRepository.includeApproverAsViewer(
				manager,
				roPositions.map((pos) => pos.id),
				ERecordViewerType.DISPATCHER,
				record.id,
			),
		]);
		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.APPROVE_RECORD_TO_RO,
			record.unitId,
			recordForNotification,
		);
	}

	private async handleExternalRecordDispatch(
		manager: EntityManager,
		record: Record,
		roPositions: Position[],
		recordForNotification: Record,
	) {
		await Promise.all([
			this.outgoingInstanceRepository.submitExternalRecordForRO(
				manager,
				record.id,
				record.content?.[0]?.id,
			),
			this.recordViewerRepository.includeApproverAsViewer(
				manager,
				roPositions.map((pos) => pos.id),
				ERecordViewerType.DISPATCHER,
				record.id,
			),
		]);
		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.APPROVE_RECORD_TO_RO,
			record.unitId,
			recordForNotification,
		);
	}

	async sendExternalToRO(
		recordId: string,
		payload: SendToRoDto,
		user: TCurrentUser,
	) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			if (
				await this.completeRequestFormFinalStepOnSendToRo(
					qr.manager,
					recordId,
					user,
				)
			) {
				return;
			}

			const record = await this.recordRepository.findOneWithOutgoingInstances(
				qr.manager,
				recordId,
				user.employee.position.id,
			);

			await this.handleBaseSendToRO(qr.manager, record, payload, user);

			await this.outgoingInstanceRepository.submitExternalRecordForRO(
				qr.manager,
				recordId,
				record.content?.[0]?.id,
			);
		});
	}

	async sendInternalToRO(
		recordId: string,
		payload: SendToRoDto,
		user: TCurrentUser,
	) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			if (
				await this.completeRequestFormFinalStepOnSendToRo(
					qr.manager,
					recordId,
					user,
				)
			) {
				return;
			}

			const record = await this.recordRepository.findOneWithOutgoingInstances(
				qr.manager,
				recordId,
				user.employee.position.id,
			);

			await this.handleBaseSendToRO(qr.manager, record, payload, user);

			await this.outgoingInstanceRepository.submitInternalRecordToRecordBox(
				qr.manager,
				record.id,
				record.unitId,
			);
		});
	}

	async dispatchInternalMemo(
		recordId: string,
		payload: SendToRoDto,
		user: TCurrentUser,
	) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			if (
				await this.completeRequestFormFinalStepOnSendToRo(
					qr.manager,
					recordId,
					user,
				)
			) {
				return;
			}

			const record = await this.recordRepository.findOneWithOutgoingInstances(
				qr.manager,
				recordId,
				user.employee.position.id,
			);

			await this.handleBaseSendToRO(qr.manager, record, payload, user);

			await this.outgoingInstanceRepository.submitInternalMemo(
				qr.manager,
				record.id,
				record.content?.[0]?.receiverEmployees?.map((e) => ({
					id: e.employeePositionId,
					positionId: e.employeePosition.positionId,
				})),
				record.content?.find((c) => c.isCurrent)?.receiverPositions,
				record.unitId,
				// user.employee.position.isDelegate
				// 	? user.employee.position.delegatorId
				// 	: user.employee.position.employeePositionId,
				user.employee.position.isDelegate
					? user.employee.position.employeePositionId
					: undefined,
				record.recordPrefixId,
				record.initiatorId,
				record.initiatorPositionId,
				record.preferredLanguage,
				record.isCustomReferenceNumber,
				record.referenceNumber,
			);
		});
	}

	private async handleBaseSendToRO(
		manager: EntityManager,
		record: Record,
		payload: SendToRoDto,
		user: TCurrentUser,
	) {
		const history: OutgoingHistory = {
			amharicCreatedAt: await formatEthiopianDateAmharic(new Date().getTime()),
			action: ERecordWorkflowAction.SEND_TO_RO,
			employeePositionId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			positionId: user.employee.position.id,
			comment: payload.comment,
			isCurrent: true,
			recordContentId: record.content?.find((c) => c.isCurrent)?.id,
			outgoingInstanceId: record.outgoingInstances[0].id,
			recordId: record.id,
			isWithDelegation: user.employee.position.isDelegate,
			delegatorEmployeePositionId: user?.employee?.position?.delegatorId
				? user.employee.position.employeePositionId
				: undefined,
			version: record.content?.find((c) => c.isCurrent)?.version,
		};

		const now = new Date();
		await this.outgoingInstanceRepository.updateInstance(
			manager,
			{
				currentStepId: null,
				currentStepDefinitionId: null,
				status: EOutgoingWorkflowStatus.FINISHED,
				recordId: record.id,
				isCurrent: true,
				id: record.outgoingInstances[0].id,
				completedAt: now,
				amharicCompletedAt: await formatEthiopianDateAmharic(now.getTime()),
				completedById: user.employee.position.employeePositionId,
			},
			true,
			history,
			record.id,
		);

		const roPositions = await this.outgoingInstanceRepository.getROPosition([
			record.unitId,
		]);

		if (!record.isSecured) {
			await this.recordViewerRepository.includeApproverAsViewer(
				manager,
				roPositions.map((pos) => pos.id),
				ERecordViewerType.DISPATCHER,
				record.id,
			);
		}

		const letterSign = this.resolveRequestFormLetterSignPayload(
			record,
			payload,
		);
		const content = record.content?.find((c) => c.isCurrent);

		// Checker letter signature/teeter already applied at STAMP_CHECKED.
		if (!letterSign.useCheckerAssets) {
			if (letterSign.stampId) {
				await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
					manager,
					user.employee.position.employeePositionId,
					user.employee.position.isDelegate,
					content?.id,
					letterSign.stampId,
					content?.version,
				);
			} else {
				await this.outgoingInstanceRepository.attachStampToOutgoingInstance(
					manager,
					user.employee.position.employeePositionId,
					user.employee.position.isDelegate,
					content?.id,
					payload?.stampId,
					content?.version,
				);
			}

			const delegator = user.employee.delegatedPositions.find(
				(delegatedPosition) =>
					delegatedPosition.id === user.employee.position.id,
			);

			await this.recordCollaboratorRepository.signRecord(manager, {
				recordId: record.id,
				signatureId: letterSign.signatureId,
				recordContentId: content?.id,
				version: content?.version,
				delegatorId: delegator?.id,
			});
		}

		await this.recordRepository.flagRecordGenerationStart(record.id, manager);
		this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
			recordId: record.id,
			key: ERecordGenerationPoint.WITH_SIGNATURE_AND_STAMP,
		});

		try {
			await this.notificationService.sendNotification(
				roPositions.map((pos) => ({
					appKey: "SmartOffice:Record",
					channel: ENotificationChannel.IN_APP,
					subject: this.createApprovalNotification(
						record.content?.[0]?.subject,
						user.employee.position.name,
					),
					content: this.createApprovalNotification(
						record.content?.[0]?.subject,
						user.employee.position.name,
					),
					metadata: {
						recordType: record.recordTypeKey,
						route: "Outgoing:RO",
					},
					positionId: pos.id,
					itemId: record.id,
					itemType: "Record",
				})),
				manager,
			);
		} catch (error) {
			console.error("Error sending notification for RO:", error);
		}
	}

	async myPendingApprovals(
		user: TCurrentUser,
		query: QueryParamsDto<OutgoingInstance>,
		outgoingQuery: OutgoingInstanceQueryParamsDto,
	) {
		const result = await this.outgoingInstanceRepository.getMyPendingApprovals(
			user.employee.position.id,
			query,
			outgoingQuery,
			user,
		);

		await this.transactionRepository.executeInTransaction(async (qr) => {
			for (const item of result.items) {
				if (item.record?.workflowKind !== ERecordWorkflowKind.REQUEST_FORM) {
					continue;
				}
				if (
					item.id &&
					(await this.requestFormParallelWorkflowService.isParallelInstance(
						qr.manager,
						item.id,
					))
				) {
					continue;
				}
				await this.syncRequestFormStepContext(qr.manager, item);
				if (item.currentStepDefinitionId) {
					item.currentStepDefinition =
						(await this.workflowDefinitionRepository.getStepById(
							item.currentStepDefinitionId,
							qr.manager,
						)) ?? item.currentStepDefinition;
				}
				const stepPositionId =
					item.currentStepDefinition?.positionId ?? item.currentStepId;
				if (stepPositionId) {
					item.currentStep = await qr.manager.getRepository(Position).findOne({
						where: { id: stepPositionId },
					});
				}
			}
			await this.requestFormParallelWorkflowService.enrichInstances(
				qr.manager,
				result.items,
			);
		});

		return result;
	}

	async myParentPendingApprovals(
		user: TCurrentUser,
		query: QueryParamsDto<OutgoingInstance>,
		outgoingQuery: RecordQueryParamsDto,
	) {
		return await this.outgoingInstanceRepository.getMyPendingApprovals(
			user.employee.position.parentPositionId,
			query,
			outgoingQuery,
			user,
		);
	}

	async myDelegatedPendingApprovals(
		user: TCurrentUser,
		query: QueryParamsDto<OutgoingInstance>,
		outgoingQuery: OutgoingInstanceQueryParamsDto,
	) {
		const result =
			await this.outgoingInstanceRepository.getAllDelegatedPendingApprovals(
				user.employee.delegatedPositions.map((p) => p.id),
				query,
				outgoingQuery,
				user,
			);
		await this.transactionRepository.executeInTransaction(async (qr) => {
			await this.requestFormParallelWorkflowService.enrichInstances(
				qr.manager,
				result.items,
			);
		});
		return result;
	}

	async recordsToBeDispatched(
		user: TCurrentUser,
		query: QueryParamsDto<OutgoingInstance>,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findRecordsToBeDispatched(
			user.employee.unitId,
			query,
			recordQuery,
		);
	}

	async dispatchedRecords(
		user: TCurrentUser,
		query: QueryParamsDto<OutgoingInstance>,
		recordQuery: RecordQueryParamsDto,
	) {
		return await this.findRecordRepository.findDispatchedRecords(
			user.employee.unitId,
			query,
			recordQuery,
		);
	}

	async _directDispatch(
		payload: DirectDispatchRecordDto,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const record = await this.getDirectRecordForDispatch(
			manager,
			payload.recordId,
		);

		const employeePositionId = user.employee.position.isDelegate
			? user.employee.position.delegatorId
			: user.employee.position.employeePositionId;

		if (record.initiatorId !== employeePositionId) {
			throw new BadRequestException("user_not_initiator");
		}

		await this.recordSendingPolicyService.assertRecipientsAllowedForEmployeePosition(
			{
				unitId: user.employee.unitId,
				senderEmployeePositionId: record.initiatorId,
				recordType: ERecordType.DIRECT,
				positionIds:
					record.content
						?.find((content) => content.isCurrent)
						?.receiverPositions.map((receiver) => receiver.positionId) ?? [],
				employeePositionIds:
					record.content
						?.find((content) => content.isCurrent)
						?.receiverEmployees.map(
							(receiver) => receiver.employeePositionId,
						) ?? [],
				manager,
			},
		);

		await Promise.all([
			this.mailboxRepository.assignToDesignatedUsersBySender(
				record,
				{
					recordId: record.id,
				},
				manager,
				user,
			),
			this.recordRepository.updateRecordStatusOnDirectRecordDispatch(
				{
					contentId: record.content?.find((c) => c.isCurrent)?.id,
					outgoingInstanceId: record.outgoingInstances[0]?.id,
					recordId: record.id,
					version: record.content?.find((c) => c.isCurrent)?.version,
					signatureId: payload.signatureId,
				},
				user,
				false,
				manager,
			),
		]);

		await this.recordRepository.flagRecordGenerationStart(record.id, manager);
		const recordNotification =
			await this.recordRepository.getRecordForNotification(record.id, manager);
		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.DISPATCHED_BY_RO,
			user.employee.unitId,
			recordNotification,
		);
		this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
			recordId: record.id,
			key: ERecordGenerationPoint.WITH_SEAL,
		});
	}

	async directDispatchToReceiver(
		payload: DirectDispatchRecordDto,
		user: TCurrentUser,
	) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const record = await this.recordRepository.findOne(payload.recordId);

			if (!record) {
				throw new BadRequestException("record_not_found");
			}

			if (record.initiationType === ERecordInitiation.TEAM) {
				await this.recordTeamSubmissionService.submitRecordForTeamReview(
					user,
					qr.manager,
					payload.recordId,
					payload.signatureId,
				);
				return;
			}

			return this._directDispatch(payload, user, qr.manager);
		});
	}

	async _directDispatchFromTeamApproval(
		recordId: string,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		const record = await this.recordRepository.getRecordWithContentId(
			recordId,
			manager,
		);

		this.validateDirectRecordDispatch(record);
		const signatureId = record.metadata?.initiatorSignatureId;
		await this.recordSendingPolicyService.assertRecipientsAllowedForEmployeePosition(
			{
				unitId: user.employee.unitId,
				senderEmployeePositionId: record.initiatorId,
				recordType: ERecordType.DIRECT,
				positionIds:
					record.content
						?.find((content) => content.isCurrent)
						?.receiverPositions.map((receiver) => receiver.positionId) ?? [],
				employeePositionIds:
					record.content
						?.find((content) => content.isCurrent)
						?.receiverEmployees.map(
							(receiver) => receiver.employeePositionId,
						) ?? [],
				manager,
			},
		);

		await Promise.all([
			this.mailboxRepository.assignToDesignatedUsersBySender(
				record,
				{ recordId },
				manager,
				user,
			),
			this.recordRepository.updateRecordStatusOnDirectRecordDispatch(
				{
					contentId: record.content?.find((c) => c.isCurrent)?.id,
					outgoingInstanceId: record.outgoingInstances[0]?.id,
					recordId: record.id,
					version: record.content?.find((c) => c.isCurrent)?.version,
					signatureId,
				},
				user,
				true,
				manager,
			),
		]);

		await this.recordRepository.flagRecordGenerationStart(record.id, manager);
		const recordNotification =
			await this.recordRepository.getRecordForNotification(record.id, manager);
		await this.notificationEventService.sendNotification(
			manager,
			ENotificationEventKey.DISPATCHED_BY_RO,
			user.employee.unitId,
			recordNotification,
		);
		this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
			recordId: record.id,
			key: ERecordGenerationPoint.WITH_SEAL,
		});
	}

	private validateDirectRecordDispatch(record: Record) {
		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		if (
			!(
				record.statusKey === RecordStatusLabel[ERecordStatus.TEAM_SIGNATURE] ||
				record.statusKey === RecordStatusLabel[ERecordStatus.TEAM_REJECTED] ||
				record.statusKey === RecordStatusLabel[ERecordStatus.DRAFT]
			)
		) {
			throw new BadRequestException("record_not_in_team_review");
		}

		if (record.recordTypeKey !== ERecordType.DIRECT) {
			throw new BadRequestException("record_not_direct");
		}

		const signatureId = record.metadata?.initiatorSignatureId;
		if (!signatureId) {
			throw new BadRequestException("initiator_signature_not_found");
		}
	}

	async dispatchToReceiver(payload: DispatchRecordDto, user: TCurrentUser) {
		return await this.transactionRepository.executeInTransaction(async (qr) => {
			const record = await this.getRecordForDispatchAndUnit(
				qr.manager,
				payload.recordId,
			);

			const unitIds = record.receivingUnits.map((r) => r.unitId);

			if (
				!record.isCustomReferenceNumber &&
				!payload.recordPrefixId &&
				isNullOrEmpty(
					record.unit.configuration?.referenceNumberPrefix?.[
						record.preferredLanguage
					],
				)
			) {
				throw new BadRequestException("reference_number_prefix_not_found");
			}

			if (payload.recordPrefixId) {
				if (record.recordPrefixId) {
					throw new BadRequestException("record_prefix_already_set");
				}
				await this.outgoingInstanceRepository.updateRecordPrefix(
					record.id,
					payload.recordPrefixId,
					qr.manager,
				);
			}

			if (
				record.recordTypeKey === ERecordType.EXTERNAL ||
				record.recordTypeKey === ERecordType.INTERNAL ||
				record.recordTypeKey === ERecordType.INTERNAL_MEMO
			) {
				await this.recordSendingPolicyService.assertRecordTypeAllowedForEmployeePosition(
					{
						unitId: user.employee.unitId,
						senderEmployeePositionId: record.initiatorId,
						recordType: record.recordTypeKey,
						manager: qr.manager,
					},
				);
			}
			if (
				record.recordTypeKey === ERecordType.INTERNAL ||
				record.recordTypeKey === ERecordType.INTERNAL_MEMO
			) {
				await this.recordSendingPolicyService.assertRecipientsAllowedForEmployeePosition(
					{
						unitId: user.employee.unitId,
						senderEmployeePositionId: record.initiatorId,
						recordType: record.recordTypeKey,
						positionIds:
							record.content
								?.find((content) => content.isCurrent)
								?.receiverPositions.map((receiver) => receiver.positionId) ??
							[],
						employeePositionIds:
							record.content
								?.find((content) => content.isCurrent)
								?.receiverEmployees.map(
									(receiver) => receiver.employeePositionId,
								) ?? [],
						manager: qr.manager,
					},
				);
			}

			let referenceNumber: string;
			if (record.isCustomReferenceNumber) {
				if (!record.referenceNumber?.trim()) {
					throw new BadRequestException("custom_reference_number_required");
				}
				referenceNumber = record.referenceNumber.trim();
			} else {
				referenceNumber = await generateReferenceNumber(
					record.unit.configuration.referenceNumberPrefix,
					user.employee.unitId,
					qr.manager,
					ERecordSequenceType.INTERNAL,
					payload.recordPrefixId || record.recordPrefixId,
					record.preferredLanguage,
					record.unit.configuration.referenceNumberCountFirst,
				);
			}

			const roPositions =
				await this.outgoingInstanceRepository.getROPosition(unitIds);

			await Promise.all([
				record.recordTypeKey === ERecordType.EXTERNAL
					? this.uploadExternalRecordToMailbox(
							qr.manager,
							record,
							unitIds,
							roPositions,
						)
					: Promise.resolve(),
				record.recordTypeKey === ERecordType.INTERNAL
					? this.mailboxRepository.assignToDesignatedUsersBySender(
							record,
							{
								recordId: record.id,
							},
							qr.manager,
							user,
						)
					: Promise.resolve(),
				this.recordRepository.updateRecordStatusOnDispatch(
					{
						contentId: record.content?.find((c) => c.isCurrent)?.id,
						outgoingInstanceId: record.outgoingInstances[0]?.id,
						recordId: record.id,
						version: record.content?.find((c) => c.isCurrent)?.version,
						sealId: payload.sealId,
						attachmentSealId: payload.attachmentSealId,
						referenceNumber,
					},
					user,
					qr.manager,
				),
				this.outgoingInstanceRepository.auditDispatcherOnInstance(
					qr.manager,
					record.outgoingInstances[0].id,
					user.employee.position.employeePositionId,
				),
			]);

			await this.recordRepository.flagRecordGenerationStart(
				record.id,
				qr.manager,
			);
			const recordNotification =
				await this.recordRepository.getRecordForNotification(
					record.id,
					qr.manager,
				);
			await this.notificationEventService.sendNotification(
				qr.manager,
				ENotificationEventKey.DISPATCHED_BY_RO,
				user.employee.unitId,
				recordNotification,
			);
			this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
				recordId: record.id,
				key: ERecordGenerationPoint.WITH_SEAL,
			});
		});
	}

	private async uploadExternalRecordToMailbox(
		manager: EntityManager,
		record: Record,
		unitIds: string[],
		roPositions: Position[],
	) {
		this.recordBoxRepository.uploadOnMailBox(manager, {
			recordId: record.id,
			unitIds: unitIds,
		});

		await this.recordViewerRepository.includeApproverAsViewer(
			manager,
			roPositions.map((pos) => pos.id),
			ERecordViewerType.RECEIVER_RO,
			record.id,
		);
	}

	private async getRecordForDispatchAndUnit(
		manager: EntityManager,
		recordId: string,
	) {
		const record = await this.recordRepository.getRecordWithContentId(recordId);

		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		if (record.statusKey === RecordStatusLabel[ERecordStatus.DISPATCHED]) {
			throw new BadRequestException("record_already_dispatched");
		}
		if (record.statusKey !== RecordStatusLabel[ERecordStatus.APPROVED]) {
			throw new BadRequestException("can_not_dispatch_unapproved_record");
		}

		if (
			!record.isCustomReferenceNumber &&
			isNullOrEmpty(
				record.unit.configuration.referenceNumberPrefix[
					record.preferredLanguage
				],
			)
		) {
			throw new BadRequestException("unit_reference_number_prefix_not_set");
		}
		// if (record.recordTypeKey !== ERecordType.EXTERNAL) {
		// 	throw new BadRequestException("record_not_external");
		// }

		return record;
	}

	private async getDirectRecordForDispatch(
		manager: EntityManager,
		recordId: string,
	) {
		const record = await this.recordRepository.getRecordWithContentId(
			recordId,
			manager,
		);

		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		if (record.statusKey === RecordStatusLabel[ERecordStatus.DISPATCHED]) {
			throw new BadRequestException("record_already_dispatched");
		}
		if (record.statusKey !== RecordStatusLabel[ERecordStatus.DRAFT]) {
			throw new BadRequestException("can_not_dispatch_unapproved_record");
		}

		if (record.recordTypeKey !== ERecordType.DIRECT) {
			throw new BadRequestException("record_not_direct");
		}

		return record;
	}

	private generateReferenceNumber(unitKey: string, organizationKey: string) {
		return `${unitKey}/${organizationKey}/${new Date().getFullYear()}/${Math.floor(
			Math.random() * 1000000,
		)}`;
	}
}
