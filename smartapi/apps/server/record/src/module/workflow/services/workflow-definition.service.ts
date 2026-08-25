import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { FormActionSignature } from "@/so/entities/record/workflow/form-action-signature.entity";
import { FormSignatureStamp } from "@/so/entities/record/workflow/form-signature-stamp.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RequestFormDocumentWorkflow } from "@/so/entities/record/workflow/request-form-document-workflow.entity";
import { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { canUserActAsRecordInitiator } from "@/so/helpers/can-user-act-as-record-initiator.helper";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EEventEmitterKey } from "@/so/utils/enums/event-emitter.key";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import {
	ERecordDmsLinkRole,
	ERecordWorkflowKind,
	ERequestFormBundleMode,
	ERequestFormCompletionMode,
	ERequestFormDocumentAccess,
	ERequestFormDocumentWorkflowStatus,
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
	ERequestFormSubmissionMode,
	ERequestFormType,
} from "@/so/utils/enums/statuses/request-form.enum";
import { EOutgoingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	ERecordGenerationPoint,
	ERecordWorkflowAction,
} from "@/so/utils/types/iam/record.type";
import {
	BadRequestException,
	ForbiddenException,
	Inject,
	Injectable,
	Logger,
	forwardRef,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectDataSource } from "@nestjs/typeorm";
import {
	EAttachmentOnlyListMode,
	EFormProcessingScope,
	FormProcessingQueryDto,
} from "src/module/record/dtos/record-query.dto";
import { FindRecordRepository } from "src/module/record/repositories/find-record.repository";
import { RecordService } from "src/module/record/services/record.service";
import { extractSourceDocumentIdFromFileInfo } from "src/utils/record-attachment-dms.helper";
import {
	buildRequestFormAvailableActions,
	hasMixedDocumentStepActions,
	pickInstanceSharedActions,
} from "src/utils/request-form-available-actions.util";
import { resolveWorkflowStepSignatureSlot } from "src/utils/request-form-signature-slot.util";
import {
	hasBundledForm,
	normalizeDmsLinksForSubmissionMode,
	pickBudgetTargetLink,
} from "src/utils/request-form-stamp-target.util";
import {
	completesWithSummaryHandoff,
	isAttachmentOnlySubmission,
	isLetterBundleContext,
	isLetterBundleMode,
	resolveEffectiveBundleMode,
} from "src/utils/request-form-workflow-mode.util";
import { DataSource, EntityManager, In } from "typeorm";
import {
	CreateRequestRecordDto,
	CreateWorkflowDefinitionDto,
	EffectiveWorkflowResponseDto,
	FillRequestFormBudgetDto,
	ProduceSummaryDto,
	RequestFormDocumentWorkflowOverrideDto,
	SeedDefaultWorkflowDefinitionDto,
	UpdateBundleLinksDto,
	UpdateRequestRecordDto,
	UpdateWorkflowDefinitionDto,
	WorkflowDefinitionResponseDto,
} from "../dtos/workflow-definition.dto";
import { OutgoingInstanceRepository } from "../repositories/outgoing-instance.repository";
import { WorkflowDefinitionRepository } from "../repositories/workflow-definition.repository";
import { DocxFormMergeService } from "./docx-form-merge.service";
import {
	FormSignatureStampService,
	type TFormOverlayPayload,
} from "./form-signature-stamp.service";
import { OutgoingHistoryService } from "./outgoing-history.service";
import { OutgoingInstanceService } from "./outgoing-instance.service";
import { RequestFormAttachmentRecordService } from "./request-form-attachment-record.service";
import {
	RequestFormDmsHandoffService,
	type TRequestFormHandoffResult,
} from "./request-form-dms-handoff.service";
import { RequestFormParallelWorkflowService } from "./request-form-parallel-workflow.service";
import type { TParallelWorkflowScope } from "./request-form-parallel-workflow.service";

@Injectable()
export class WorkflowDefinitionService {
	private readonly logger = new Logger(WorkflowDefinitionService.name);

	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		private readonly workflowDefinitionRepository: WorkflowDefinitionRepository,
		private readonly formSignatureStampService: FormSignatureStampService,
		private readonly docxFormMergeService: DocxFormMergeService,
		private readonly transactionService: TransactionService,
		private readonly outgoingInstanceRepository: OutgoingInstanceRepository,
		private readonly requestFormAttachmentRecordService: RequestFormAttachmentRecordService,
		private readonly requestFormDmsHandoffService: RequestFormDmsHandoffService,
		private readonly requestFormParallelWorkflowService: RequestFormParallelWorkflowService,
		private readonly eventEmitter: EventEmitter2,
		private readonly findRecordRepository: FindRecordRepository,
		private readonly outgoingHistoryService: OutgoingHistoryService,
		@Inject(forwardRef(() => RecordService))
		private readonly recordService: RecordService,
		@Inject(forwardRef(() => OutgoingInstanceService))
		private readonly outgoingInstanceService: OutgoingInstanceService,
	) {}

	async getCatalog(user: TCurrentUser) {
		const definitions =
			await this.workflowDefinitionRepository.findAllGlobalForUnit(
				user.employee.unitId,
			);
		const submissionModesByType = new Map<
			ERequestFormType,
			Set<ERequestFormSubmissionMode>
		>();
		for (const definition of definitions) {
			if (!definition.isActive) {
				continue;
			}
			const modes =
				submissionModesByType.get(definition.requestTypeKey) ??
				new Set<ERequestFormSubmissionMode>();
			modes.add(definition.submissionMode);
			submissionModesByType.set(definition.requestTypeKey, modes);
		}

		return {
			requestFormTypes: Object.values(ERequestFormType).map((key) => {
				const modes = submissionModesByType.get(key) ?? new Set();
				return {
					key,
					submissionMode: modes.size > 1 ? "both" : ([...modes][0] ?? null),
				};
			}),
			stepActions: Object.values(ERequestFormStepAction),
		};
	}

	/**
	 * Form Processing tab: attachment-only request forms across lifecycle scopes.
	 * Returns each scope's native `{ count, items }` plus action catalogs for FE tabs.
	 */
	async listFormProcessing(
		user: TCurrentUser,
		query: QueryParamsDto<Record | OutgoingInstance>,
		formQuery: FormProcessingQueryDto,
	) {
		const { scope, action, stepActions, ...filters } = formQuery;
		const recordQuery = {
			...filters,
			action,
			stepActions,
			attachmentOnlyMode: EAttachmentOnlyListMode.ONLY,
		};

		this.logger.log(
			`[FormProcessing] Querying list for user position: ${user.employee.position.id}, scope: ${scope}`,
		);

		let result: { count: number; items: unknown[] };
		switch (scope) {
			case EFormProcessingScope.SENT: {
				const sent = await this.findRecordRepository.findMyRecords(
					user,
					query as QueryParamsDto<Record>,
					{
						...recordQuery,
						status: RecordStatusLabel[ERecordStatus.SUBMITTED],
					},
				);

				const enrichedItems = await this.enrichSentItemsWithWorkflowActions(
					sent.items as Record[],
				);

				let mappedItems = enrichedItems.map((item) =>
					this.mapToUnifiedFormProcessingItem({
						record: item,
						workflowActions: item.workflowActions,
					}),
				);

				if (stepActions?.length) {
					mappedItems = mappedItems.filter((item: any) => {
						const actionKey = item.workflowActions?.currentStepAction;
						return actionKey && stepActions.includes(actionKey);
					});
				}

				result = {
					count: mappedItems.length,
					items: mappedItems,
				};
				break;
			}
			case EFormProcessingScope.TO_APPROVE: {
				const unpaginatedQuery = {
					...query,
					skip: undefined,
					take: undefined,
				} as QueryParamsDto<OutgoingInstance>;

				const pending = await this.outgoingInstanceService.myPendingApprovals(
					user,
					unpaginatedQuery,
					recordQuery,
				);

				const adjustmentRes = await this.findRecordRepository.findMyRecords(
					user,
					unpaginatedQuery as QueryParamsDto<Record>,
					{
						...recordQuery,
						status: RecordStatusLabel[ERecordStatus.ADJUSTMENT],
					},
				);
				const returnedRes = await this.findRecordRepository.findMyRecords(
					user,
					unpaginatedQuery as QueryParamsDto<Record>,
					{
						...recordQuery,
						status: RecordStatusLabel[ERecordStatus.RETURNED],
					},
				);

				const adjustmentItems = [
					...(adjustmentRes.items as Record[]),
					...(returnedRes.items as Record[]),
				];

				const mappedAdjustments = adjustmentItems.map((record) =>
					this.mapToUnifiedFormProcessingItem({
						record,
						isAdjustment: true,
						workflowActions: {
							currentStepAction: ERequestFormStepAction.FORWARD_STAMP_PREPARED,
							currentStepKey: "preparer_step",
							signatureSlot: ERequestFormSignatureSlot.PREPARED_BY,
							signConfig: null,
							writeConfig: null,
							nextStepAction: null,
							nextStepKey: null,
							availableActions: [
								{
									key: "approve",
									api: "go-to-next",
									requiresComment: false,
								},
							],
						},
					}),
				);

				const enrichedPending =
					await this.enrichPendingItemsWithWorkflowActions(pending.items);

				const mappedPending = enrichedPending.map((item) =>
					this.mapToUnifiedFormProcessingItem({
						record: item.record as Record,
						instanceId: item.id,
						workflowActions: item.workflowActions,
						documentWorkflowActions: item.documentWorkflowActions,
						isMixedDocumentGroup: item.isMixedDocumentGroup,
					}),
				);

				let combinedItems = [...mappedPending, ...mappedAdjustments];
				if (stepActions?.length) {
					combinedItems = combinedItems.filter((item: any) => {
						const actionKey = item.workflowActions?.currentStepAction;
						return actionKey && stepActions.includes(actionKey);
					});
				}
				const totalCount = combinedItems.length;

				const skip = query.skip !== undefined ? Number(query.skip) : 0;
				const take = query.take !== undefined ? Number(query.take) : 10;
				const paginatedItems = combinedItems.slice(skip, skip + take);

				result = {
					count: totalCount,
					items: paginatedItems,
				};
				break;
			}
			case EFormProcessingScope.COMPLETED: {
				const completedRecords =
					await this.findRecordRepository.findMyCompletedRecords(
						user,
						query as QueryParamsDto<Record>,
						recordQuery,
					);

				const mappedCompleted = (completedRecords.items as Record[]).map(
					(record) => this.mapToUnifiedFormProcessingItem({ record }),
				);

				result = {
					count: completedRecords.count,
					items: mappedCompleted,
				};
				break;
			}
			default:
				throw new BadRequestException("invalid_form_processing_scope");
		}

		if (scope === EFormProcessingScope.COMPLETED) {
			return {
				...result,
				possibleHistoryActions: [
					ERecordWorkflowAction.APPROVE,
					ERecordWorkflowAction.REJECT,
					ERecordWorkflowAction.SEND_BACK,
				],
			};
		}

		const configuredStepActions =
			await this.getConfiguredAttachmentOnlyStepActions(user.employee.unitId);

		return {
			...result,
			possibleStepActions: Object.values(ERequestFormStepAction),
			configuredStepActions,
		};
	}

	private mapToUnifiedFormProcessingItem(payload: {
		record: Record;
		instanceId?: string | null;
		isAdjustment?: boolean;
		workflowActions?: any | null;
		documentWorkflowActions?: any[];
		isMixedDocumentGroup?: boolean;
	}) {
		const {
			record,
			instanceId = null,
			isAdjustment = false,
			workflowActions = null,
			documentWorkflowActions,
			isMixedDocumentGroup,
		} = payload;

		const subject = record.content?.[0]?.subject || record.letterName || "";

		return {
			id: instanceId || record.id,
			recordId: record.id,
			instanceId,
			subject,
			requestTypeKey: record.requestTypeKey,
			statusKey: record.statusKey,
			isAdjustment,
			createdAt: record.createdAt,
			updatedAt: record.updatedAt,
			initiator: {
				employeeName: record.initiator?.employee?.name || null,
				positionName: record.initiator?.position?.name || null,
			},
			workflowActions,
			...(documentWorkflowActions && { documentWorkflowActions }),
			...(isMixedDocumentGroup !== undefined && { isMixedDocumentGroup }),
		};
	}

	/**
	 * Attach per-item `workflowActions`: current/next step + available actions
	 * for sent request-form records.
	 */
	async enrichSentItemsWithWorkflowActions(items: Record[]): Promise<
		Array<
			Record & {
				workflowActions: ReturnType<
					typeof buildRequestFormAvailableActions
				> | null;
			}
		>
	> {
		const definitionIds = [
			...new Set(
				items
					.flatMap((item) => {
						const activeInstance = item.outgoingInstances?.[0];
						return [
							item.workflowDefinitionId,
							activeInstance?.currentStepDefinition?.workflowDefinitionId,
						];
					})
					.filter((id): id is string => Boolean(id)),
			),
		];

		const definitions = await Promise.all(
			definitionIds.map((id) =>
				this.workflowDefinitionRepository.findByIdWithSteps(id),
			),
		);
		const definitionById = new Map(
			definitions
				.filter((definition): definition is WorkflowDefinition =>
					Boolean(definition),
				)
				.map((definition) => [definition.id, definition] as const),
		);

		return items.map((item) => {
			const activeInstance = item.outgoingInstances?.[0];
			const currentStep = activeInstance?.currentStepDefinition;
			const definitionId =
				currentStep?.workflowDefinitionId ?? item.workflowDefinitionId;
			const definition = definitionId
				? definitionById.get(definitionId)
				: undefined;

			if (!definition || !currentStep?.id || !currentStep.action) {
				return Object.assign(item, { workflowActions: null });
			}

			return Object.assign(item, {
				workflowActions: buildRequestFormAvailableActions({
					currentStep,
					definition,
				}),
			});
		});
	}

	/**
	 * Attach per-item `workflowActions`: current/next step + approve/reject/send_back
	 * (or fill_budget / send_to_ro) so the FE can render the right buttons.
	 */
	/**
	 * Adds the action metadata for the active document workflow, rather than
	 * falling back to the record's root definition. This matters when a memo
	 * record is Payment Summary but its currently active branch is Settlement.
	 */
	async enrichPendingItemsWithWorkflowActions(
		items: OutgoingInstance[],
	): Promise<
		Array<
			OutgoingInstance & {
				workflowActions: ReturnType<
					typeof buildRequestFormAvailableActions
				> | null;
				documentWorkflowActions?: Array<{
					documentId: string;
					documentWorkflowId: string;
					sourceRecordId?: string | null;
					role: string;
					workflowActions: ReturnType<typeof buildRequestFormAvailableActions>;
				}>;
				isMixedDocumentGroup?: boolean;
			}
		>
	> {
		const definitionIds = [
			...new Set(
				items
					.flatMap((item) => [
						item.record?.workflowDefinitionId,
						item.currentStepDefinition?.workflowDefinitionId,
					])
					.filter((id): id is string => Boolean(id)),
			),
		];

		const definitions = await Promise.all(
			definitionIds.map((id) =>
				this.workflowDefinitionRepository.findByIdWithSteps(id),
			),
		);
		const definitionById = new Map(
			definitions
				.filter((definition): definition is WorkflowDefinition =>
					Boolean(definition),
				)
				.map((definition) => [definition.id, definition] as const),
		);

		return items.map((item) => {
			const scope = (
				item as OutgoingInstance & {
					workflowDocumentScope?: TParallelWorkflowScope;
				}
			).workflowDocumentScope;

			if (scope?.documents?.length) {
				const documentWorkflowActions = scope.documents.map((document) => ({
					documentId: document.documentId,
					documentWorkflowId: document.documentWorkflowId,
					sourceRecordId: document.sourceRecordId ?? null,
					role: document.role,
					workflowActions: buildRequestFormAvailableActions({
						currentStep: document.currentStep,
						definition: document.workflowDefinition,
					}),
				}));
				const firstDocActions = documentWorkflowActions[0]?.workflowActions;
				const isMixedDocumentGroup = hasMixedDocumentStepActions(
					scope.stepActions,
				);

				if (
					documentWorkflowActions.length === 1 &&
					firstDocActions &&
					!isMixedDocumentGroup
				) {
					return Object.assign(item, {
						documentWorkflowActions,
						isMixedDocumentGroup: false,
						workflowActions: firstDocActions,
					});
				}

				if (!isMixedDocumentGroup && firstDocActions) {
					return Object.assign(item, {
						documentWorkflowActions,
						isMixedDocumentGroup: false,
						workflowActions: firstDocActions,
					});
				}

				return Object.assign(item, {
					documentWorkflowActions,
					isMixedDocumentGroup: true,
					workflowActions: firstDocActions
						? {
								...firstDocActions,
								currentStepAction: scope.stepAction,
								signatureSlot: null,
								signConfig: null,
								writeConfig: null,
								nextStepAction: null,
								nextStepKey: null,
								stepActions: scope.stepActions,
								isMixedDocumentGroup: true,
								availableActions: pickInstanceSharedActions(
									firstDocActions.availableActions,
								),
							}
						: null,
				});
			}

			const definitionId =
				item.currentStepDefinition?.workflowDefinitionId ??
				item.record?.workflowDefinitionId;
			const definition = definitionId
				? definitionById.get(definitionId)
				: undefined;
			const currentStep = item.currentStepDefinition;
			if (!definition || !currentStep?.id || !currentStep.action) {
				return Object.assign(item, { workflowActions: null });
			}

			return Object.assign(item, {
				workflowActions: buildRequestFormAvailableActions({
					currentStep,
					definition,
				}),
			});
		});
	}

	/** Distinct step actions from the unit's active attachment-only global definitions. */
	private async getConfiguredAttachmentOnlyStepActions(
		unitId: string,
	): Promise<ERequestFormStepAction[]> {
		const definitions =
			await this.workflowDefinitionRepository.findAllGlobalForUnit(unitId);
		const actions = new Set<ERequestFormStepAction>();
		for (const definition of definitions) {
			if (
				!definition.isActive ||
				definition.submissionMode !== ERequestFormSubmissionMode.ATTACHMENT_ONLY
			) {
				continue;
			}
			for (const step of definition.steps ?? []) {
				if (step.isActive === false) continue;
				if (step?.action) {
					actions.add(step.action);
				}
			}
		}
		return [...actions];
	}

	async listForCurrentUnit(
		user: TCurrentUser,
	): Promise<WorkflowDefinitionResponseDto[]> {
		const definitions =
			await this.workflowDefinitionRepository.findAllGlobalForUnit(
				user.employee.unitId,
			);
		return definitions.map((definition) => this.mapDefinition(definition));
	}

	async getGlobalByRequestType(
		requestTypeKey: ERequestFormType,
		user: TCurrentUser,
	): Promise<WorkflowDefinitionResponseDto> {
		const definition =
			await this.workflowDefinitionRepository.findActiveGlobalByUnitAndType(
				user.employee.unitId,
				requestTypeKey,
			);
		if (!definition) {
			throw new BadRequestException("workflow_definition_not_found");
		}
		return this.mapDefinition(definition);
	}

	async getEffectiveWorkflowForRecord(
		recordId: string,
		user: TCurrentUser,
	): Promise<EffectiveWorkflowResponseDto> {
		const record =
			await this.workflowDefinitionRepository.findRecordWorkflowContext(
				recordId,
				user.employee.unitId,
			);

		if (
			!record ||
			record.workflowKind !== ERecordWorkflowKind.REQUEST_FORM ||
			!record.workflowDefinitionId ||
			!record.requestTypeKey
		) {
			throw new BadRequestException("request_form_workflow_not_found");
		}

		const effectiveDefinition =
			await this.workflowDefinitionRepository.findByIdWithSteps(
				record.workflowDefinitionId,
			);
		if (!effectiveDefinition) {
			throw new BadRequestException("workflow_definition_not_found");
		}
		const documentBranches = await this.dataSource
			.getRepository(RequestFormDocumentWorkflow)
			.find({
				where: { recordId },
				select: {
					documentId: true,
					workflowDefinitionId: true,
					currentStepDefinitionId: true,
					status: true,
					isRequired: true,
					recordDmsLink: { workflowDefinitionId: true },
				},
				relations: { recordDmsLink: true },
			});
		const recordState = await this.dataSource.getRepository(Record).findOne({
			where: { id: recordId },
			select: { statusKey: true },
		});
		const requiredBranches = documentBranches.filter(
			(branch) => branch.isRequired,
		);
		const allRequiredDocumentsCompleted =
			requiredBranches.length > 0 &&
			requiredBranches.every(
				(branch) =>
					branch.status === ERequestFormDocumentWorkflowStatus.COMPLETED,
			);
		const hasAdjustment = requiredBranches.some(
			(branch) =>
				branch.status === ERequestFormDocumentWorkflowStatus.ADJUSTMENT,
		);
		const hasRejection = requiredBranches.some(
			(branch) => branch.status === ERequestFormDocumentWorkflowStatus.REJECTED,
		);
		const workflowStatus = hasAdjustment
			? "adjustment"
			: hasRejection
				? "rejected"
				: allRequiredDocumentsCompleted
					? "completed"
					: "in_progress";
		const definitionsById = new Map<string, WorkflowDefinition>();
		for (const definitionId of new Set(
			documentBranches.map((branch) => branch.workflowDefinitionId),
		)) {
			const definition =
				await this.workflowDefinitionRepository.findByIdWithSteps(definitionId);
			if (definition) {
				definitionsById.set(definitionId, definition);
			}
		}
		const isAtFinalInteractiveStep = (
			branch: (typeof documentBranches)[number],
		): boolean => {
			if (branch.status === ERequestFormDocumentWorkflowStatus.COMPLETED) {
				return true;
			}
			if (
				branch.status !== ERequestFormDocumentWorkflowStatus.ACTIVE ||
				!branch.currentStepDefinitionId
			) {
				return false;
			}
			const definition = definitionsById.get(branch.workflowDefinitionId);
			const interactiveSteps = [...(definition?.steps ?? [])]
				.filter((step) => step.isActive !== false)
				.filter(
					(step) => step.action !== ERequestFormStepAction.HANDOFF_TO_SUMMARY,
				)
				.sort((a, b) => a.stepOrder - b.stepOrder);
			return interactiveSteps.at(-1)?.id === branch.currentStepDefinitionId;
		};
		const isAtFinalDispatchStage =
			requiredBranches.length > 0 &&
			requiredBranches.every(isAtFinalInteractiveStep);

		let baseDefinition: WorkflowDefinition | null = null;
		if (record.baseWorkflowDefinitionId) {
			baseDefinition =
				await this.workflowDefinitionRepository.findByIdWithSteps(
					record.baseWorkflowDefinitionId,
				);
		}

		return {
			recordId: record.id,
			requestTypeKey: effectiveDefinition.requestTypeKey,
			isCustomized:
				!!record.baseWorkflowDefinitionId ||
				documentBranches.some(
					(branch) =>
						branch.recordDmsLink?.workflowDefinitionId ===
						branch.workflowDefinitionId,
				),
			status: workflowStatus,
			isReadyForDispatch:
				(workflowStatus === "completed" &&
					recordState?.statusKey ===
						RecordStatusLabel[ERecordStatus.APPROVED]) ||
				(workflowStatus === "in_progress" && isAtFinalDispatchStage),
			effectiveDefinition: this.mapDefinition(effectiveDefinition),
			baseDefinition: baseDefinition
				? this.mapDefinition(baseDefinition)
				: null,
			documentWorkflows: documentBranches.flatMap((branch) => {
				const definition = definitionsById.get(branch.workflowDefinitionId);
				return definition
					? [
							{
								documentId: branch.documentId,
								workflowDefinitionId: branch.workflowDefinitionId,
								status: branch.status,
								isCustomized:
									branch.recordDmsLink?.workflowDefinitionId ===
										branch.workflowDefinitionId ||
									(definition.id === record.workflowDefinitionId &&
										!!record.baseWorkflowDefinitionId),
								source:
									branch.recordDmsLink?.workflowDefinitionId ===
									branch.workflowDefinitionId
										? "document_override"
										: definition.id === record.workflowDefinitionId &&
												!!record.baseWorkflowDefinitionId
											? "record_override"
											: "resolved",
								effectiveDefinition: this.mapDefinition(definition),
							},
						]
					: [];
			}),
		};
	}

	async create(
		dto: CreateWorkflowDefinitionDto,
		user: TCurrentUser,
	): Promise<WorkflowDefinitionResponseDto> {
		const definition =
			await this.workflowDefinitionRepository.createGlobalForUnit(
				user.employee.unitId,
				dto,
			);
		const withSteps =
			(await this.workflowDefinitionRepository.findByIdWithSteps(
				definition.id,
			)) ?? definition;
		return this.mapDefinition(withSteps);
	}

	async update(
		id: string,
		dto: UpdateWorkflowDefinitionDto,
		user: TCurrentUser,
	): Promise<WorkflowDefinitionResponseDto> {
		const definition = await this.transactionService.executeInTransaction(
			async (qr) =>
				this.workflowDefinitionRepository.updateGlobalDefinition(
					id,
					user.employee.unitId,
					dto,
					qr.manager,
				),
		);
		const withSteps =
			(await this.workflowDefinitionRepository.findByIdWithSteps(
				definition.id,
			)) ?? definition;
		return this.mapDefinition(withSteps);
	}

	async rejectActiveWorkflowsForDefinition(
		id: string,
		user: TCurrentUser,
	): Promise<{
		definitionId: string;
		rejectedRecordIds: string[];
		count: number;
	}> {
		return this.transactionService.executeInTransaction(async (qr) => {
			const manager = qr.manager;
			const definition =
				await this.workflowDefinitionRepository.findByIdWithSteps(id, manager);
			if (
				!definition ||
				definition.unitId !== user.employee.unitId ||
				definition.recordId
			) {
				throw new BadRequestException("workflow_definition_not_found");
			}

			const branchRows = await manager
				.getRepository(RequestFormDocumentWorkflow)
				.find({
					where: {
						workflowDefinitionId: id,
						status: In([
							ERequestFormDocumentWorkflowStatus.WAITING,
							ERequestFormDocumentWorkflowStatus.ACTIVE,
						]),
					},
					select: { recordId: true },
				});
			const directRows = await manager
				.getRepository(OutgoingInstance)
				.createQueryBuilder("instance")
				.innerJoin("instance.record", "record")
				.select("instance.recordId", "recordId")
				.where("record.workflowDefinitionId = :definitionId", {
					definitionId: id,
				})
				.andWhere("instance.status = :status", {
					status: EOutgoingWorkflowStatus.ACTIVE,
				})
				.getRawMany<{ recordId: string }>();
			const recordIds = [
				...new Set([
					...branchRows.map((row) => row.recordId),
					...directRows.map((row) => row.recordId),
				]),
			];

			for (const recordId of recordIds) {
				await this.requestFormParallelWorkflowService.rejectAllForRecord(
					manager,
					recordId,
				);
				await manager.getRepository(OutgoingInstance).update(
					{
						recordId,
						status: EOutgoingWorkflowStatus.ACTIVE,
					},
					{
						status: EOutgoingWorkflowStatus.FINISHED,
						isCurrent: false,
						currentStepId: null,
						currentStepDefinitionId: null,
					},
				);
				await this.outgoingInstanceRepository.returnRecordToInitiator(
					{ adjustment: false, recordId },
					manager,
				);
			}

			return {
				definitionId: id,
				rejectedRecordIds: recordIds,
				count: recordIds.length,
			};
		});
	}

	async getOne(
		id: string,
		user: TCurrentUser,
	): Promise<WorkflowDefinitionResponseDto> {
		const definition =
			await this.workflowDefinitionRepository.findByIdWithSteps(id);
		if (
			!definition ||
			definition.unitId !== user.employee.unitId ||
			definition.recordId
		) {
			throw new BadRequestException("workflow_definition_not_found");
		}
		return this.mapDefinition(definition);
	}

	async seedDefault(
		dto: SeedDefaultWorkflowDefinitionDto,
		user: TCurrentUser,
	): Promise<WorkflowDefinitionResponseDto> {
		const requestTypeKey =
			dto.requestTypeKey ?? ERequestFormType.PAYMENT_SUMMARY;
		const steps =
			await this.workflowDefinitionRepository.buildDefaultStepsForRequestType(
				user.employee.unitId,
				requestTypeKey,
			);

		const isPaymentRequest =
			requestTypeKey === ERequestFormType.PAYMENT_REQUEST;
		const isMemoRoute = requestTypeKey === ERequestFormType.MEMO;

		const seedName = isPaymentRequest
			? {
					en: "Payment Request (Attachment Only)",
					am: "Payment Request (Attachment Only)",
				}
			: isMemoRoute
				? {
						en: "Internal Memo (request forms attached)",
						am: "Internal Memo (request forms attached)",
					}
				: {
						en: "Payment Request & Authorization",
						am: "Payment Request & Authorization",
					};

		const seedDescription = isPaymentRequest
			? {
					en: "Client unit check → approve → handoff to summary producer",
					am: "Client unit check → approve → handoff to summary producer",
				}
			: isMemoRoute
				? {
						en: "Internal memo letter with attached request/summary forms: check → finance budget → approve → finance process",
						am: "Internal memo letter with attached request/summary forms: check → finance budget → approve → finance process",
					}
				: {
						en: "Chief check → Finance budget → CoS/HR approve → Finance process → RO",
						am: "Chief check → Finance budget → CoS/HR approve → Finance process → RO",
					};

		const definition =
			await this.workflowDefinitionRepository.createGlobalForUnit(
				user.employee.unitId,
				{
					requestTypeKey,
					name: seedName,
					description: seedDescription,
					isActive: true,
					submissionMode: isPaymentRequest
						? ERequestFormSubmissionMode.ATTACHMENT_ONLY
						: ERequestFormSubmissionMode.WITH_LETTER,
					completionMode: isPaymentRequest
						? ERequestFormCompletionMode.HANDOFF_TO_SUMMARY
						: isMemoRoute
							? ERequestFormCompletionMode.FINISH_LOCALLY
							: ERequestFormCompletionMode.SEND_TO_RO,
					bundleMode: isMemoRoute
						? ERequestFormBundleMode.LETTER_WITH_FORMS
						: ERequestFormBundleMode.NONE,
					steps,
				},
			);
		const withSteps =
			(await this.workflowDefinitionRepository.findByIdWithSteps(
				definition.id,
			)) ?? definition;
		return this.mapDefinition(withSteps);
	}

	/**
	 * Single entry for all request-form types. Behavior is resolved from the
	 * unit's workflow definition for `requestTypeKey` (submissionMode /
	 * completionMode / stamp targeting) — callers do not send modes.
	 */
	async submitRequestRecord(
		dto: CreateRequestRecordDto,
		user: TCurrentUser,
	): Promise<{ recordId: string }> {
		if (dto.recordId && dto.recordDraft) {
			throw new BadRequestException(
				"request_form_submit_accepts_record_id_or_record_draft_not_both",
			);
		}

		const result = await this.transactionService.executeInTransaction(
			async (qr) => {
				if (!dto.recordDraft) {
					return this.executeRequestFormSubmit(qr.manager, dto, user);
				}

				const record = await this.recordService.create(
					{
						...dto.recordDraft,
						workflowKind: ERecordWorkflowKind.REQUEST_FORM,
					},
					user,
					qr.manager,
				);
				return this.executeRequestFormSubmit(
					qr.manager,
					{ ...dto, recordId: record.id, recordDraft: undefined },
					user,
				);
			},
		);

		// Generate the cover-letter PDF without attaching an initiator signature.
		if (result.generateLetterPdf) {
			this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
				recordId: result.recordId,
				key: ERecordGenerationPoint.WITH_INITIATOR_SIGNATURE,
			});
		}

		return { recordId: result.recordId };
	}

	/**
	 * Edit DMS links / subject on an Adjustment|Returned request form and
	 * send it back into the workflow (initiator only).
	 */
	async updateAndResubmitRequestRecord(
		recordId: string,
		dto: UpdateRequestRecordDto,
		user: TCurrentUser,
	): Promise<{ recordId: string }> {
		const result = await this.transactionService.executeInTransaction(
			async (qr) =>
				this.executeRequestFormResubmit(qr.manager, recordId, dto, user),
		);

		if (result.generateLetterPdf) {
			this.eventEmitter.emit(EEventEmitterKey.GENERATE_RECORD_PDF, {
				recordId: result.recordId,
				key: ERecordGenerationPoint.WITH_INITIATOR_SIGNATURE,
			});
		}

		return { recordId: result.recordId };
	}

	/**
	 * @deprecated Prefer POST /submit with requestTypeKey + recordId.
	 * Kept as a thin alias that maps coverLetterRecordId → recordId.
	 */
	async produceSummary(
		dto: ProduceSummaryDto,
		user: TCurrentUser,
	): Promise<{ recordId: string }> {
		return this.submitRequestRecord(
			{
				requestTypeKey: dto.summaryRequestTypeKey,
				recordId: dto.coverLetterRecordId,
				dmsLinks: dto.dmsLinks,
				signatureId: dto.signatureId,
				stampId: dto.stampId,
			},
			user,
		);
	}

	private async executeRequestFormSubmit(
		manager: EntityManager,
		dto: CreateRequestRecordDto,
		user: TCurrentUser,
		options?: { recordId?: string },
	): Promise<{
		recordId: string;
		generateLetterPdf: boolean;
	}> {
		await this.workflowDefinitionRepository.assertRequestFormEnabled(
			user.employee.unitId,
			manager,
		);

		const explicitRecordId = dto.recordId ?? options?.recordId;
		const submissionMode =
			dto.submissionMode ??
			(explicitRecordId
				? ERequestFormSubmissionMode.WITH_LETTER
				: ERequestFormSubmissionMode.ATTACHMENT_ONLY);
		const globalDefinition =
			await this.workflowDefinitionRepository.findActiveGlobalByUnitAndType(
				user.employee.unitId,
				dto.requestTypeKey,
				manager,
				submissionMode,
			);
		if (!globalDefinition) {
			throw new BadRequestException("workflow_definition_not_found");
		}

		const attachmentOnly = isAttachmentOnlySubmission(globalDefinition);
		const withLetter =
			globalDefinition.submissionMode ===
			ERequestFormSubmissionMode.WITH_LETTER;
		if (!attachmentOnly && !explicitRecordId) {
			throw new BadRequestException("record_id_required");
		}

		let record: Record;
		if (explicitRecordId) {
			const loaded = await manager.getRepository(Record).findOne({
				where: { id: explicitRecordId, unitId: user.employee.unitId },
				relations: { content: true },
			});
			if (!loaded) {
				throw new BadRequestException("record_not_found");
			}
			record = loaded;
		} else {
			// attachment_only with no draft — create a DMS-only shell record
			record = await this.requestFormAttachmentRecordService.createShell(
				manager,
				user,
				{
					requestTypeKey: dto.requestTypeKey,
					dmsLinks: dto.dmsLinks,
					subject: dto.subject,
				},
			);
		}

		// Letter-with-forms is driven by the letter record type (internal_memo),
		// not by requestTypeKey. FE keeps requestTypeKey = document.requestFormType
		// (e.g. payment_summary) for step routing.
		const effectiveBundleMode = resolveEffectiveBundleMode({
			recordTypeKey: record.recordTypeKey,
			bundleMode: globalDefinition.bundleMode,
			// This draft is becoming a request-form workflow below. Resolve its
			// submission rules as such before validating the attached form types.
			workflowKind: ERecordWorkflowKind.REQUEST_FORM,
		});
		const letterBundle = isLetterBundleMode(effectiveBundleMode);
		const dmsLinks = await this.resolveDmsLinksToDocuments(
			manager,
			record.id,
			normalizeDmsLinksForSubmissionMode(
				dto.dmsLinks,
				globalDefinition.submissionMode,
				effectiveBundleMode,
			),
		);

		// Summary is required for with_letter routes and for memo-letter bundles
		// (budget always targets the summary attachment).
		if (
			(withLetter || letterBundle) &&
			!dmsLinks.some((link) => link.role === ERecordDmsLinkRole.SUMMARY)
		) {
			throw new BadRequestException("summary_document_required");
		}

		if (letterBundle && !hasBundledForm(dmsLinks)) {
			throw new BadRequestException("bundle_requires_attached_form");
		}

		if (
			record.workflowKind === ERecordWorkflowKind.REQUEST_FORM &&
			record.workflowDefinitionId
		) {
			throw new BadRequestException("record_already_submitted_as_request_form");
		}

		const currentContent = record.content?.find((c) => c.isCurrent);
		if (!currentContent) {
			throw new BadRequestException("record_content_not_found");
		}

		const requestFormTypeByDocumentId =
			await this.assertDmsLinksMatchRequestType(
				manager,
				dmsLinks,
				dto.requestTypeKey,
				effectiveBundleMode,
			);

		let effectiveDefinition = globalDefinition;
		let baseWorkflowDefinitionId: string | null = null;

		if (dto.workflowOverride?.steps?.length) {
			effectiveDefinition =
				await this.workflowDefinitionRepository.createRecordScopedDefinition(
					manager,
					{
						unitId: user.employee.unitId,
						recordId: record.id,
						requestTypeKey: dto.requestTypeKey,
						sourceDefinitionId: globalDefinition.id,
						name: dto.workflowOverride.name ?? globalDefinition.name,
						steps: dto.workflowOverride.steps,
						bundleMode: effectiveBundleMode,
					},
				);
			baseWorkflowDefinitionId = globalDefinition.id;
		}

		const documentWorkflowDefinitionIds =
			await this.createDocumentWorkflowOverrides(manager, {
				recordId: record.id,
				unitId: user.employee.unitId,
				sourceDefinition: effectiveDefinition,
				bundleMode: effectiveBundleMode,
				dmsLinks,
				overrides: dto.documentWorkflowOverrides,
			});

		await safeSave(
			manager.getRepository(Record),
			{ id: record.id },
			{
				workflowKind: ERecordWorkflowKind.REQUEST_FORM,
				requestTypeKey: dto.requestTypeKey,
				workflowDefinitionId: effectiveDefinition.id,
				baseWorkflowDefinitionId,
				...(letterBundle && {
					requestFormBudgetFillerPositionId: dto.budgetFillerPositionId ?? null,
					requestFormMemoPreparerPositionId:
						dto.memoPreparerPositionId ?? user.employee.position.id,
					requestFormContributorPositionIds:
						await this.resolveLetterBundleContributorPositionIds(
							manager,
							dmsLinks,
							dto.memoPreparerPositionId ?? user.employee.position.id,
							dto.contributorPositionIds,
						),
				}),
			},
		);

		const linkRepo = manager.getRepository(RecordDmsLink);
		const previousLinks = await linkRepo.find({
			where: { recordId: record.id },
			select: {
				documentId: true,
				baseDocumentVersionId: true,
			},
		});
		const previousBaseByDocumentId = new Map(
			previousLinks
				.filter((link) => link.documentId && link.baseDocumentVersionId)
				.map((link) => [link.documentId, link.baseDocumentVersionId]),
		);
		await linkRepo.delete({ recordId: record.id });

		const resolvedLinks = await Promise.all(
			dmsLinks.map(async (link) => {
				const snapshotVersionId =
					await this.docxFormMergeService.resolveContentSnapshotVersionId(
						manager,
						link.documentId,
						link.documentVersionId,
					);
				const baseDocumentVersionId =
					await this.docxFormMergeService.resolvePreservedGoldenVersionId(
						manager,
						link.documentId,
						previousBaseByDocumentId.get(link.documentId),
						snapshotVersionId,
					);
				return linkRepo.create({
					recordId: record.id,
					documentId: link.documentId,
					documentVersionId: snapshotVersionId,
					baseDocumentVersionId,
					role: link.role,
					requestFormType:
						link.requestFormType ??
						requestFormTypeByDocumentId.get(link.documentId) ??
						null,
					isPrimary: link.isPrimary ?? false,
					workflowDefinitionId:
						documentWorkflowDefinitionIds.get(link.documentId) ?? null,
				});
			}),
		);

		await this.requestFormParallelWorkflowService.assertDocumentsNotInAnotherLiveWorkflow(
			manager,
			record.id,
			resolvedLinks.map((link) => link.documentId),
		);
		const savedLinks = await linkRepo.save(resolvedLinks);

		await this.docxFormMergeService.lockDocumentsForRequestForm(
			manager,
			savedLinks.map((link) => link.documentId),
		);

		await this.formSignatureStampService.syncRecordAttachmentsFromDmsLinks(
			manager,
			record.id,
			savedLinks.map((link) => ({
				documentId: link.documentId,
				documentVersionId: link.documentVersionId,
			})),
		);

		// Cover letter / internal memo is not signed at prepare-time. Only the
		// DMS request-form document receives PREPARED_BY via stampOnForward.
		await this.formSignatureStampService.stampOnForward(manager, {
			recordId: record.id,
			slot: ERequestFormSignatureSlot.PREPARED_BY,
			user,
			submissionMode: effectiveDefinition.submissionMode,
			bundleMode: effectiveBundleMode,
		});

		await this.outgoingInstanceService.startWorkflow(manager, user, {
			recordId: record.id,
			subject: currentContent.subject,
		});

		return {
			recordId: record.id,
			// Internal memo letter always needs a letter PDF; attachment_only
			// shells do not.
			generateLetterPdf: !attachmentOnly || letterBundle,
		};
	}

	private async executeRequestFormResubmit(
		manager: EntityManager,
		recordId: string,
		dto: UpdateRequestRecordDto,
		user: TCurrentUser,
	): Promise<{
		recordId: string;
		generateLetterPdf: boolean;
	}> {
		await this.workflowDefinitionRepository.assertRequestFormEnabled(
			user.employee.unitId,
			manager,
		);

		const record = await manager.getRepository(Record).findOne({
			where: { id: recordId, unitId: user.employee.unitId },
			relations: { content: true },
		});
		if (!record) {
			throw new BadRequestException("record_not_found");
		}
		if (record.workflowKind !== ERecordWorkflowKind.REQUEST_FORM) {
			throw new BadRequestException("not_a_request_form_record");
		}
		if (
			record.statusKey !== RecordStatusLabel[ERecordStatus.ADJUSTMENT] &&
			record.statusKey !== RecordStatusLabel[ERecordStatus.RETURNED]
		) {
			throw new BadRequestException(
				"request_form_resubmit_only_allowed_for_adjustment_or_returned",
			);
		}
		if (!canUserActAsRecordInitiator(record, user)) {
			throw new ForbiddenException(
				"only_initiator_can_edit_draft_or_adjustment_records",
			);
		}

		const requestTypeKey =
			dto.requestTypeKey ?? record.requestTypeKey ?? undefined;
		if (!requestTypeKey) {
			throw new BadRequestException("request_type_key_required");
		}
		const existingDefinition = record.workflowDefinitionId
			? await this.workflowDefinitionRepository.findByIdWithSteps(
					record.workflowDefinitionId,
					manager,
				)
			: null;
		const submissionMode =
			dto.submissionMode ?? existingDefinition?.submissionMode;

		const globalDefinition =
			await this.workflowDefinitionRepository.findActiveGlobalByUnitAndType(
				user.employee.unitId,
				requestTypeKey,
				manager,
				submissionMode,
			);
		if (!globalDefinition) {
			throw new BadRequestException("workflow_definition_not_found");
		}

		const attachmentOnly = isAttachmentOnlySubmission(globalDefinition);
		const withLetter =
			globalDefinition.submissionMode ===
			ERequestFormSubmissionMode.WITH_LETTER;
		const effectiveBundleMode = resolveEffectiveBundleMode({
			recordTypeKey: record.recordTypeKey,
			bundleMode: globalDefinition.bundleMode,
			workflowKind: record.workflowKind,
		});
		const letterBundle = isLetterBundleMode(effectiveBundleMode);
		const dmsLinks = await this.resolveDmsLinksToDocuments(
			manager,
			record.id,
			normalizeDmsLinksForSubmissionMode(
				dto.dmsLinks,
				globalDefinition.submissionMode,
				effectiveBundleMode,
			),
		);

		if (
			(withLetter || letterBundle) &&
			!dmsLinks.some((link) => link.role === ERecordDmsLinkRole.SUMMARY)
		) {
			throw new BadRequestException("summary_document_required");
		}

		if (letterBundle && !hasBundledForm(dmsLinks)) {
			throw new BadRequestException("bundle_requires_attached_form");
		}

		const currentContent = record.content?.find((c) => c.isCurrent);
		if (!currentContent) {
			throw new BadRequestException("record_content_not_found");
		}

		const requestFormTypeByDocumentId =
			await this.assertDmsLinksMatchRequestType(
				manager,
				dmsLinks,
				requestTypeKey,
				effectiveBundleMode,
			);

		await this.docxFormMergeService.unlockRecordLinkedDocumentsForRequestForm(
			manager,
			record.id,
		);

		await manager.getRepository(FormSignatureStamp).delete({
			recordId: record.id,
		});
		await manager.getRepository(FormActionSignature).delete({
			recordId: record.id,
		});

		let effectiveDefinition = globalDefinition;
		let baseWorkflowDefinitionId: string | null =
			record.baseWorkflowDefinitionId ?? null;

		if (dto.workflowOverride?.steps?.length) {
			effectiveDefinition =
				await this.workflowDefinitionRepository.createRecordScopedDefinition(
					manager,
					{
						unitId: user.employee.unitId,
						recordId: record.id,
						requestTypeKey,
						sourceDefinitionId: globalDefinition.id,
						name: dto.workflowOverride.name ?? globalDefinition.name,
						steps: dto.workflowOverride.steps,
					},
				);
			baseWorkflowDefinitionId = globalDefinition.id;
		} else if (
			!record.workflowDefinitionId ||
			record.requestTypeKey !== requestTypeKey
		) {
			effectiveDefinition = globalDefinition;
			baseWorkflowDefinitionId = null;
		} else {
			const existing =
				await this.workflowDefinitionRepository.findByIdWithSteps(
					record.workflowDefinitionId,
					manager,
				);
			if (existing?.isActive) {
				effectiveDefinition = existing;
			}
		}

		const documentWorkflowDefinitionIds =
			await this.createDocumentWorkflowOverrides(manager, {
				recordId: record.id,
				unitId: user.employee.unitId,
				sourceDefinition: effectiveDefinition,
				bundleMode: effectiveBundleMode,
				dmsLinks,
				overrides: dto.documentWorkflowOverrides,
			});

		await safeSave(
			manager.getRepository(Record),
			{ id: record.id },
			{
				workflowKind: ERecordWorkflowKind.REQUEST_FORM,
				requestTypeKey,
				workflowDefinitionId: effectiveDefinition.id,
				baseWorkflowDefinitionId,
				...(letterBundle && {
					requestFormContributorPositionIds:
						await this.resolveLetterBundleContributorPositionIds(
							manager,
							dmsLinks,
							record.requestFormMemoPreparerPositionId ??
								user.employee.position.id,
							undefined,
						),
				}),
			},
		);

		if (dto.subject?.trim() && currentContent.id) {
			await safeSave(
				manager.getRepository(RecordContent),
				{ id: currentContent.id },
				{ subject: dto.subject.trim() },
			);
			currentContent.subject = dto.subject.trim();
		}

		const linkRepo = manager.getRepository(RecordDmsLink);
		const previousLinks = await linkRepo.find({
			where: { recordId: record.id },
			select: {
				documentId: true,
				baseDocumentVersionId: true,
			},
		});
		const previousBaseByDocumentId = new Map(
			previousLinks
				.filter((link) => link.documentId && link.baseDocumentVersionId)
				.map((link) => [link.documentId, link.baseDocumentVersionId]),
		);
		await linkRepo.delete({ recordId: record.id });

		const resolvedLinks = await Promise.all(
			dmsLinks.map(async (link) => {
				const snapshotVersionId =
					await this.docxFormMergeService.resolveContentSnapshotVersionId(
						manager,
						link.documentId,
						link.documentVersionId,
					);
				const baseDocumentVersionId =
					await this.docxFormMergeService.resolvePreservedGoldenVersionId(
						manager,
						link.documentId,
						previousBaseByDocumentId.get(link.documentId),
						snapshotVersionId,
					);
				return linkRepo.create({
					recordId: record.id,
					documentId: link.documentId,
					documentVersionId: snapshotVersionId,
					baseDocumentVersionId,
					role: link.role,
					requestFormType:
						link.requestFormType ??
						requestFormTypeByDocumentId.get(link.documentId) ??
						null,
					isPrimary: link.isPrimary ?? false,
					workflowDefinitionId:
						documentWorkflowDefinitionIds.get(link.documentId) ?? null,
				});
			}),
		);

		await this.requestFormParallelWorkflowService.assertDocumentsNotInAnotherLiveWorkflow(
			manager,
			record.id,
			resolvedLinks.map((link) => link.documentId),
		);
		const savedLinks = await linkRepo.save(resolvedLinks);

		await this.docxFormMergeService.lockDocumentsForRequestForm(
			manager,
			savedLinks.map((link) => link.documentId),
		);

		await this.formSignatureStampService.syncRecordAttachmentsFromDmsLinks(
			manager,
			record.id,
			savedLinks.map((link) => ({
				documentId: link.documentId,
				documentVersionId: link.documentVersionId,
			})),
		);

		await this.formSignatureStampService.stampOnForward(manager, {
			recordId: record.id,
			slot: ERequestFormSignatureSlot.PREPARED_BY,
			user,
			submissionMode: effectiveDefinition.submissionMode,
			bundleMode: effectiveBundleMode,
		});

		await this.outgoingInstanceService.startWorkflow(manager, user, {
			recordId: record.id,
			subject: currentContent.subject,
		});

		return {
			recordId: record.id,
			generateLetterPdf: !attachmentOnly || letterBundle,
		};
	}

	async updateBundleLinks(
		recordId: string,
		dto: UpdateBundleLinksDto,
		user: TCurrentUser,
	): Promise<{ recordId: string }> {
		return this.transactionService.executeInTransaction(async (qr) => {
			const manager = qr.manager;
			const record = await manager.getRepository(Record).findOne({
				where: { id: recordId, unitId: user.employee.unitId },
				select: {
					id: true,
					workflowKind: true,
					workflowDefinitionId: true,
					recordTypeKey: true,
				},
			});
			if (!record) {
				throw new BadRequestException("record_not_found");
			}
			if (record.workflowKind !== ERecordWorkflowKind.REQUEST_FORM) {
				throw new BadRequestException("not_a_request_form_workflow");
			}

			const definition = record.workflowDefinitionId
				? await manager.getRepository(WorkflowDefinition).findOne({
						where: { id: record.workflowDefinitionId },
						select: { bundleMode: true },
					})
				: null;
			const letterBundle = isLetterBundleContext({
				recordTypeKey: record.recordTypeKey,
				bundleMode: definition?.bundleMode,
				workflowKind: record.workflowKind,
			});
			if (letterBundle) {
				if (!dto.dmsLinks.some((l) => l.role === ERecordDmsLinkRole.SUMMARY)) {
					throw new BadRequestException("summary_document_required");
				}
				if (!hasBundledForm(dto.dmsLinks)) {
					throw new BadRequestException("bundle_requires_attached_form");
				}
			}

			const instance = await manager.getRepository(OutgoingInstance).findOne({
				where: { recordId, isCurrent: true },
				select: {
					id: true,
					status: true,
					currentStepDefinitionId: true,
				},
			});
			if (!instance || instance.status !== EOutgoingWorkflowStatus.ACTIVE) {
				throw new BadRequestException("instance_not_active");
			}

			const linkRepo = manager.getRepository(RecordDmsLink);
			const previousLinks = await linkRepo.find({
				where: { recordId },
				select: {
					documentId: true,
					baseDocumentVersionId: true,
					requestFormType: true,
				},
			});
			const previousBaseByDocumentId = new Map(
				previousLinks
					.filter((link) => link.documentId && link.baseDocumentVersionId)
					.map((link) => [link.documentId, link.baseDocumentVersionId]),
			);
			const previousTypeByDocumentId = new Map(
				previousLinks.map((link) => [link.documentId, link.requestFormType]),
			);

			const dmsLinks = await this.resolveDmsLinksToDocuments(
				manager,
				recordId,
				dto.dmsLinks,
			);

			await linkRepo.delete({ recordId });

			const resolvedLinks = await Promise.all(
				dmsLinks.map(async (link) => {
					const snapshotVersionId =
						await this.docxFormMergeService.resolveContentSnapshotVersionId(
							manager,
							link.documentId,
							link.documentVersionId,
						);
					const baseDocumentVersionId =
						await this.docxFormMergeService.resolvePreservedGoldenVersionId(
							manager,
							link.documentId,
							previousBaseByDocumentId.get(link.documentId),
							snapshotVersionId,
						);
					return linkRepo.create({
						recordId,
						documentId: link.documentId,
						documentVersionId: snapshotVersionId,
						baseDocumentVersionId,
						role: link.role,
						requestFormType:
							link.requestFormType ??
							previousTypeByDocumentId.get(link.documentId) ??
							null,
						isPrimary: link.isPrimary ?? false,
					});
				}),
			);
			await this.requestFormParallelWorkflowService.assertDocumentsNotInAnotherLiveWorkflow(
				manager,
				recordId,
				resolvedLinks.map((link) => link.documentId),
			);
			await linkRepo.save(resolvedLinks);

			await this.formSignatureStampService.syncRecordAttachmentsFromDmsLinks(
				manager,
				recordId,
				resolvedLinks.map((link) => ({
					documentId: link.documentId,
					documentVersionId: link.documentVersionId,
				})),
			);

			const updates: Partial<Record> = {};
			if (dto.budgetFillerPositionId !== undefined) {
				updates.requestFormBudgetFillerPositionId = dto.budgetFillerPositionId;
			}
			if (dto.contributorPositionIds !== undefined) {
				updates.requestFormContributorPositionIds = dto.contributorPositionIds
					.length
					? dto.contributorPositionIds
					: null;
			} else if (letterBundle) {
				const memoPreparer =
					(
						await manager.getRepository(Record).findOne({
							where: { id: recordId },
							select: { requestFormMemoPreparerPositionId: true },
						})
					)?.requestFormMemoPreparerPositionId ?? user.employee.position.id;
				updates.requestFormContributorPositionIds =
					await this.resolveLetterBundleContributorPositionIds(
						manager,
						dmsLinks,
						memoPreparer,
						undefined,
					);
			}
			if (Object.keys(updates).length) {
				await safeSave(
					manager.getRepository(Record),
					{ id: recordId },
					updates,
				);
			}

			return { recordId };
		});
	}

	async fillBudget(
		dto: FillRequestFormBudgetDto,
		user: TCurrentUser,
	): Promise<{ recordId: string; advanced: boolean }> {
		return this.transactionService.executeInTransaction(async (qr) => {
			const manager = qr.manager;
			const instance =
				await this.outgoingInstanceRepository.getWorkflowByInstanceIdWithContent(
					dto.instanceId,
					manager,
				);

			if (!instance) {
				throw new BadRequestException("instance_not_found");
			}
			if (instance.status !== EOutgoingWorkflowStatus.ACTIVE) {
				throw new BadRequestException("instance_not_active");
			}
			if (instance.record.workflowKind !== ERecordWorkflowKind.REQUEST_FORM) {
				throw new BadRequestException("not_a_request_form_workflow");
			}

			if (
				await this.requestFormParallelWorkflowService.isParallelInstance(
					manager,
					dto.instanceId,
				)
			) {
				const branches =
					await this.requestFormParallelWorkflowService.getBranchesForInstance(
						manager,
						dto.instanceId,
					);
				const budgetBranches = branches.filter(
					(branch) =>
						branch.currentStepDefinition.action ===
						ERequestFormStepAction.FILL_BUDGET,
				);
				if (!budgetBranches.length) {
					throw new BadRequestException("current_step_is_not_fill_budget");
				}
				if (
					budgetBranches.some(
						(branch) => branch.currentPositionId !== user.employee.position.id,
					)
				) {
					throw new BadRequestException("user_not_in_current_position");
				}

				const entries = dto.documents?.length
					? dto.documents
					: dto.documentId && dto.budgetCode
						? [{ documentId: dto.documentId, budgetCode: dto.budgetCode }]
						: budgetBranches.length === 1 && dto.budgetCode
							? [
									{
										documentId: budgetBranches[0].documentId,
										budgetCode: dto.budgetCode,
									},
								]
							: [];
				const budgetDocumentIds = new Set(
					budgetBranches.map((branch) => branch.documentId),
				);
				// A bundle editor can submit values for every document it displays.
				// Only the documents currently at Fill Budget are actionable here;
				// ignore the rest and require a value for each budget branch.
				const budgetEntries = entries.filter((entry) =>
					budgetDocumentIds.has(entry.documentId),
				);
				if (
					budgetEntries.length !== budgetDocumentIds.size ||
					new Set(budgetEntries.map((entry) => entry.documentId)).size !==
						budgetEntries.length
				) {
					throw new BadRequestException(
						"budget_values_required_for_all_visible_documents",
					);
				}

				for (const entry of budgetEntries) {
					await this.formSignatureStampService.mergeBudgetFieldsForCurrentUser(
						manager,
						{
							recordId: instance.recordId,
							documentId: entry.documentId,
							budgetCode: entry.budgetCode,
							user,
						},
					);
				}

				const shouldAdvance = dto.advanceStep !== false;
				if (shouldAdvance) {
					await this.outgoingInstanceService.goToNext(
						{
							instanceId: dto.instanceId,
							action: ERecordWorkflowAction.APPROVE,
							comment: dto.comment,
						},
						user,
						manager,
					);
				}
				return { recordId: instance.recordId, advanced: shouldAdvance };
			}

			await this.outgoingInstanceService.syncRequestFormStepContext(
				manager,
				instance,
			);

			if (!instance.currentStepDefinitionId) {
				throw new BadRequestException("current_step_definition_not_found");
			}

			const stepDef =
				(await this.workflowDefinitionRepository.getStepById(
					instance.currentStepDefinitionId,
					manager,
				)) ?? instance.currentStepDefinition;
			if (!stepDef) {
				throw new BadRequestException("current_step_definition_not_found");
			}

			const effectiveBudgetFillerPositionId =
				instance.record.requestFormBudgetFillerPositionId ?? stepDef.positionId;
			if (
				user.employee.position.id !== stepDef.positionId &&
				user.employee.position.id !== effectiveBudgetFillerPositionId
			) {
				throw new BadRequestException("user_not_in_current_position");
			}
			if (stepDef.action !== ERequestFormStepAction.FILL_BUDGET) {
				throw new BadRequestException(
					`current_step_is_not_fill_budget:${stepDef.action ?? "unknown"}`,
				);
			}

			const linkRepo = manager.getRepository(RecordDmsLink);
			const links = await linkRepo.find({
				where: { recordId: instance.recordId },
				order: { isPrimary: "DESC" },
			});
			if (!links.length) {
				throw new BadRequestException("no_dms_documents_linked");
			}

			let submissionMode: WorkflowDefinition["submissionMode"] | undefined;
			let definitionBundleMode: ERequestFormBundleMode | undefined;
			if (instance.record.workflowDefinitionId) {
				const definition = await manager
					.getRepository(WorkflowDefinition)
					.findOne({
						where: { id: instance.record.workflowDefinitionId },
						select: { submissionMode: true, bundleMode: true },
					});
				submissionMode = definition?.submissionMode;
				definitionBundleMode = definition?.bundleMode;
			}

			const stampTarget = pickBudgetTargetLink(
				links,
				submissionMode,
				dto.documentId,
				resolveEffectiveBundleMode({
					recordTypeKey: instance.record.recordTypeKey,
					bundleMode: definitionBundleMode,
					workflowKind: instance.record.workflowKind,
				}),
			);
			if (!stampTarget) {
				throw new BadRequestException("no_stamp_target_document_linked");
			}

			const target = links.find(
				(link) => link.documentId === stampTarget.documentId,
			);
			if (!target) {
				throw new BadRequestException("no_stamp_target_document_linked");
			}
			if (!dto.budgetCode?.trim()) {
				throw new BadRequestException("budget_code_required");
			}

			await this.formSignatureStampService.mergeBudgetFieldsForCurrentUser(
				manager,
				{
					recordId: instance.recordId,
					documentId: target.documentId,
					budgetCode: dto.budgetCode,
					user,
				},
			);

			const shouldAdvance = dto.advanceStep !== false;
			if (shouldAdvance) {
				await this.outgoingInstanceService.goToNext(
					{
						instanceId: dto.instanceId,
						action: ERecordWorkflowAction.APPROVE,
						comment: dto.comment,
					},
					user,
					manager,
				);
			}

			return { recordId: instance.recordId, advanced: shouldAdvance };
		});
	}

	/**
	 * Overlay data for merging Prepared/Checked/Approved + budget fields
	 * into DMS form templates (OnlyOffice / client-side merge).
	 */
	async getFormOverlay(
		recordId: string,
		user: TCurrentUser,
	): Promise<TFormOverlayPayload> {
		return this.formSignatureStampService.buildOverlayForUnit(
			recordId,
			user.employee.unitId,
		);
	}

	/**
	 * Re-run DMS collaborator handoff for a finished attachment-only workflow.
	 * Use when last approve stamped successfully but collaborations/sub is empty.
	 */
	async retryDmsHandoff(
		recordId: string,
		user: TCurrentUser,
	): Promise<TRequestFormHandoffResult> {
		return this.transactionService.executeInTransaction(async (qr) => {
			const manager = qr.manager;
			const record = await manager.getRepository(Record).findOne({
				where: { id: recordId, unitId: user.employee.unitId },
				select: {
					id: true,
					workflowKind: true,
					workflowDefinitionId: true,
					requestTypeKey: true,
				},
			});
			if (
				!record ||
				record.workflowKind !== ERecordWorkflowKind.REQUEST_FORM ||
				!record.workflowDefinitionId
			) {
				throw new BadRequestException("request_form_workflow_not_found");
			}

			const definition =
				await this.workflowDefinitionRepository.findByIdWithSteps(
					record.workflowDefinitionId,
					manager,
				);
			if (!definition || !completesWithSummaryHandoff(definition)) {
				throw new BadRequestException("request_form_handoff_not_allowed");
			}

			return this.requestFormDmsHandoffService.shareCompletedFormsIfNeeded(
				manager,
				recordId,
				definition,
			);
		});
	}

	async unlockRecordLinkedDocs(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		const links = await manager
			.getRepository(RecordDmsLink)
			.find({ where: { recordId }, select: { documentId: true } });
		if (links.length) {
			await this.docxFormMergeService.unlockDocumentsForRequestForm(
				manager,
				links.map((l) => l.documentId),
			);
		}
	}

	/**
	 * On send-back to a non-preparer step (e.g. checker), drop Checked/Approved
	 * stamps but keep Prepared By. SIGN captures at or after the send-back target
	 * are cleared; earlier SIGN steps are kept. Remaster DOCX from golden.
	 */
	async rollbackForwardFormStamps(
		manager: EntityManager,
		recordId: string,
		options?: {
			workflowDefinitionId?: string | null;
			targetStepDefinitionId?: string | null;
		},
	): Promise<void> {
		await manager.getRepository(FormSignatureStamp).delete({
			recordId,
			slot: In([
				ERequestFormSignatureSlot.CHECKED_BY,
				ERequestFormSignatureSlot.APPROVED_BY,
			]),
		});

		if (options?.workflowDefinitionId && options?.targetStepDefinitionId) {
			const definition =
				await this.workflowDefinitionRepository.findByIdWithSteps(
					options.workflowDefinitionId,
					manager,
				);
			const targetStep = definition?.steps?.find(
				(step) => step.id === options.targetStepDefinitionId,
			);
			if (targetStep) {
				const downstreamStepIds = (definition?.steps ?? [])
					.filter((step) => step.stepOrder >= targetStep.stepOrder)
					.map((step) => step.id);
				if (downstreamStepIds.length) {
					await manager.getRepository(FormActionSignature).delete({
						recordId,
						workflowStepDefinitionId: In(downstreamStepIds),
					});
				}
			}
		} else {
			await manager.getRepository(FormActionSignature).delete({ recordId });
		}

		await this.remasterFormsAfterStampRollback(manager, recordId);
	}

	/** Re-bake linked forms from golden using whatever stamp rows remain. */
	async remasterFormsAfterStampRollback(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: { documentId: true },
		});
		for (const link of links) {
			try {
				await this.docxFormMergeService.mergeRequestFormDocument(manager, {
					recordId,
					documentId: link.documentId,
				});
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				this.logger.warn(
					`remaster after stamp rollback failed for ${link.documentId}: ${message}`,
				);
			}
		}
	}

	async applyStepSignatureIfNeeded(
		manager: EntityManager,
		payload: {
			recordId: string;
			stepAction: ERequestFormStepAction;
			signatureSlot?: ERequestFormSignatureSlot | null;
			stepKey?: string | null;
			user: TCurrentUser;
			outgoingInstanceId?: string;
			workflowStepDefinitionId?: string;
			writeValues?: Array<{ documentId: string; value: string }>;
		},
	): Promise<void> {
		if (payload.stepAction === ERequestFormStepAction.SIGN) {
			if (!payload.workflowStepDefinitionId) {
				throw new BadRequestException("current_step_definition_not_found");
			}
			await this.formSignatureStampService.signConfiguredStep(manager, {
				recordId: payload.recordId,
				workflowStepDefinitionId: payload.workflowStepDefinitionId,
				user: payload.user,
				outgoingInstanceId: payload.outgoingInstanceId,
			});
			return;
		}

		if (payload.stepAction === ERequestFormStepAction.WRITE) {
			if (!payload.workflowStepDefinitionId) {
				throw new BadRequestException("current_step_definition_not_found");
			}
			await this.formSignatureStampService.writeConfiguredStepForWorkflowScope(
				manager,
				{
					recordId: payload.recordId,
					workflowStepDefinitionId: payload.workflowStepDefinitionId,
					writeValues: payload.writeValues,
					outgoingInstanceId: payload.outgoingInstanceId,
				},
			);
			return;
		}

		const slot = resolveWorkflowStepSignatureSlot(
			payload.stepAction,
			payload.signatureSlot,
			payload.stepKey,
		);
		if (!slot) {
			return;
		}

		const record = await manager.getRepository(Record).findOne({
			where: { id: payload.recordId },
			select: {
				id: true,
				workflowDefinitionId: true,
				recordTypeKey: true,
			},
		});
		let submissionMode: WorkflowDefinition["submissionMode"] | undefined;
		let definitionBundleMode: ERequestFormBundleMode | undefined;
		if (record?.workflowDefinitionId) {
			const definition = await manager
				.getRepository(WorkflowDefinition)
				.findOne({
					where: { id: record.workflowDefinitionId },
					select: { id: true, submissionMode: true, bundleMode: true },
				});
			submissionMode = definition?.submissionMode;
			definitionBundleMode = definition?.bundleMode;
		}

		const { signatureId, stampId } =
			await this.formSignatureStampService.stampOnForward(manager, {
				recordId: payload.recordId,
				slot,
				user: payload.user,
				outgoingInstanceId: payload.outgoingInstanceId,
				workflowStepDefinitionId: payload.workflowStepDefinitionId,
				submissionMode,
				bundleMode: resolveEffectiveBundleMode({
					recordTypeKey: record?.recordTypeKey,
					bundleMode: definitionBundleMode,
					workflowKind: record?.workflowKind,
				}),
			});

		// Letter-bundle: apply checker's signature/teeter to the cover letter
		// and regenerate the letter PDF at check time (not only on send-to-RO).
		if (
			slot === ERequestFormSignatureSlot.CHECKED_BY &&
			isLetterBundleContext({
				recordTypeKey: record?.recordTypeKey,
				bundleMode: definitionBundleMode,
				workflowKind: record?.workflowKind,
			})
		) {
			const existing = await manager.getRepository(Record).findOne({
				where: { id: payload.recordId },
				select: { id: true, metadata: true },
			});
			if (existing) {
				const metadata = { ...(existing.metadata ?? {}) };
				metadata.requestFormLetterSignatureId = signatureId;
				if (stampId) {
					metadata.requestFormLetterStampId = stampId;
				} else {
					delete metadata.requestFormLetterStampId;
				}
				await manager
					.getRepository(Record)
					.update({ id: payload.recordId }, { metadata });
			}

			await this.outgoingInstanceService.applyCheckerLetterSignatureOnCheck(
				manager,
				{
					recordId: payload.recordId,
					user: payload.user,
					signatureId,
					stampId,
				},
			);
		}
	}

	async finalizeRequestFormDocumentsAsPdf(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		await this.docxFormMergeService.finalizeLinkedDocumentsAsPdf(
			manager,
			recordId,
		);
	}

	/**
	 * Materialize explicit document routes. The association is stored on the DMS
	 * link so the parallel workflow can still resolve every other document from
	 * the existing record/source/global fallback chain.
	 */
	private async createDocumentWorkflowOverrides(
		manager: EntityManager,
		payload: {
			recordId: string;
			unitId: string;
			sourceDefinition: WorkflowDefinition;
			bundleMode: ERequestFormBundleMode;
			dmsLinks: Array<{ documentId: string }>;
			overrides?: RequestFormDocumentWorkflowOverrideDto[];
		},
	): Promise<Map<string, string>> {
		const overrides = payload.overrides ?? [];
		if (!overrides.length) {
			return new Map();
		}

		const linkedDocumentIds = new Set(
			payload.dmsLinks.map((link) => link.documentId),
		);
		const definitionIds = new Map<string, string>();
		for (const override of overrides) {
			if (!linkedDocumentIds.has(override.documentId)) {
				throw new BadRequestException(
					`document_workflow_override_document_not_linked:${override.documentId}`,
				);
			}
			const definition =
				await this.workflowDefinitionRepository.createRecordScopedDefinition(
					manager,
					{
						unitId: payload.unitId,
						recordId: payload.recordId,
						requestTypeKey: payload.sourceDefinition.requestTypeKey,
						sourceDefinitionId: payload.sourceDefinition.id,
						name: override.name ?? payload.sourceDefinition.name,
						steps: override.steps,
						bundleMode: payload.bundleMode,
					},
				);
			definitionIds.set(override.documentId, definition.id);
		}
		return definitionIds;
	}

	private mapDefinition(
		definition: WorkflowDefinition,
	): WorkflowDefinitionResponseDto {
		return {
			id: definition.id,
			unitId: definition.unitId,
			recordId: definition.recordId ?? null,
			sourceDefinitionId: definition.sourceDefinitionId ?? null,
			requestTypeKey: definition.requestTypeKey,
			name: definition.name,
			description: definition.description,
			isActive: definition.isActive,
			submissionMode: definition.submissionMode,
			completionMode: definition.completionMode,
			bundleMode: definition.bundleMode ?? ERequestFormBundleMode.NONE,
			summaryTargetRequestTypeKey:
				definition.summaryTargetRequestTypeKey ?? null,
			summaryProducerPositionId: definition.summaryProducerPositionId ?? null,
			steps: [...(definition.steps ?? [])]
				.filter((step) => step.isActive !== false)
				.sort((a, b) => a.stepOrder - b.stepOrder)
				.map((step) => this.mapStep(step)),
		};
	}

	private mapStep(step: WorkflowStepDefinition) {
		return {
			id: step.id,
			order: step.stepOrder,
			key: step.key,
			name: step.name,
			positionId: step.positionId,
			position: step.position
				? {
						id: step.position.id,
						name: step.position.name,
						key: step.position.key,
						positionTypeKey: step.position.positionType?.key,
					}
				: undefined,
			action: step.action,
			documentAccess: step.documentAccess ?? ERequestFormDocumentAccess.NONE,
			editableFields: step.editableFields ?? [],
			mergeKey: step.mergeKey ?? step.key,
			signatureSlot: step.signatureSlot ?? null,
			signConfig: step.signConfig ?? null,
			writeConfig: step.writeConfig ?? null,
			sendBackTargetStepKey: step.sendBackTargetStepKey ?? null,
			summaryTargetRequestTypeKey: step.summaryTargetRequestTypeKey ?? null,
		};
	}

	/**
	 * Letter-bundle contributors = owners of linked form docs (for send-back notify).
	 * FE override wins when provided; otherwise resolve from DMS ownership.
	 * Memo preparer is excluded so they are not double-notified as a contributor.
	 */
	private async resolveLetterBundleContributorPositionIds(
		manager: EntityManager,
		links: Array<{ documentId: string; role?: string }>,
		memoPreparerPositionId: string,
		explicitOverride?: string[] | null,
	): Promise<string[] | null> {
		if (explicitOverride !== undefined && explicitOverride !== null) {
			return explicitOverride.length ? explicitOverride : null;
		}

		const formDocumentIds = links
			.filter(
				(link) =>
					link.role === ERecordDmsLinkRole.PRIMARY_FORM ||
					link.role === ERecordDmsLinkRole.SUMMARY ||
					link.role === ERecordDmsLinkRole.ATTACHMENT,
			)
			.map((link) => link.documentId);

		const ownerPositionIds =
			await this.formSignatureStampService.resolveOwnerPositionIdsForDocuments(
				manager,
				formDocumentIds,
			);

		const contributors = ownerPositionIds.filter(
			(positionId) => positionId !== memoPreparerPositionId,
		);
		return contributors.length ? contributors : null;
	}

	/**
	 * FE sometimes sends record_attachment.id as documentId (especially after
	 * Adjustment when sourceDocumentId was dropped). Resolve to a real DMS
	 * document id before version lookup. On failure, reuse an unused existing
	 * record_dms_links row for the same role when present.
	 */
	private async resolveDmsLinksToDocuments(
		manager: EntityManager,
		recordId: string,
		links: CreateRequestRecordDto["dmsLinks"],
	): Promise<CreateRequestRecordDto["dmsLinks"]> {
		if (!links?.length) {
			return links;
		}

		const existingLinks = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: {
				documentId: true,
				documentVersionId: true,
				role: true,
				isPrimary: true,
			},
		});

		const claimedDocumentIds = new Set<string>();
		const resolved: CreateRequestRecordDto["dmsLinks"] = [];
		for (const link of links) {
			let documentId: string | null = null;
			let clearExplicitVersion = false;

			try {
				documentId = await this.resolveDmsDocumentId(
					manager,
					recordId,
					link.documentId,
					existingLinks,
					claimedDocumentIds,
				);
				if (documentId !== link.documentId) {
					clearExplicitVersion = true;
				}
			} catch {
				documentId = null;
			}

			if (!documentId) {
				const byRole = existingLinks.find(
					(existing) =>
						existing.role === link.role &&
						!claimedDocumentIds.has(existing.documentId),
				);
				const byPrimary =
					link.isPrimary === true
						? existingLinks.find(
								(existing) =>
									existing.isPrimary &&
									!claimedDocumentIds.has(existing.documentId),
							)
						: undefined;
				documentId = byRole?.documentId ?? byPrimary?.documentId ?? null;
				clearExplicitVersion = true;
			}

			if (!documentId) {
				throw new BadRequestException("document_version_not_found");
			}

			claimedDocumentIds.add(documentId);
			resolved.push({
				...link,
				documentId,
				// Drop stale version ids when the document id was remapped.
				documentVersionId: clearExplicitVersion
					? undefined
					: link.documentVersionId,
			});
		}
		return resolved;
	}

	private async resolveDmsDocumentId(
		manager: EntityManager,
		recordId: string,
		maybeId: string,
		existingLinks: Array<{
			documentId: string;
			documentVersionId?: string | null;
			role: string;
			isPrimary: boolean;
		}> = [],
		claimedDocumentIds: Set<string> = new Set(),
	): Promise<string> {
		const asDocument = await manager.getRepository(Document).findOne({
			where: { id: maybeId },
			select: { id: true },
		});
		if (asDocument?.id) {
			if (claimedDocumentIds.has(asDocument.id)) {
				throw new BadRequestException("document_not_found");
			}
			return asDocument.id;
		}

		const attachment = await manager.getRepository(RecordAttachment).findOne({
			where: { id: maybeId },
			select: {
				id: true,
				sourceDocumentId: true,
				fileInfo: true,
				recordContentId: true,
			},
		});
		if (
			attachment?.sourceDocumentId &&
			!claimedDocumentIds.has(attachment.sourceDocumentId)
		) {
			return attachment.sourceDocumentId;
		}

		const knownDocumentIds = existingLinks
			.map((link) => link.documentId)
			.filter((id) => id && !claimedDocumentIds.has(id));

		const fromPath = extractSourceDocumentIdFromFileInfo(
			attachment?.fileInfo,
			knownDocumentIds.length
				? knownDocumentIds
				: existingLinks.map((link) => link.documentId),
		);
		if (fromPath && !claimedDocumentIds.has(fromPath)) {
			const exists = await manager.getRepository(Document).findOne({
				where: { id: fromPath },
				select: { id: true },
			});
			if (exists?.id) {
				if (attachment?.id) {
					await safeSave(
						manager.getRepository(RecordAttachment),
						{ id: attachment.id },
						{ sourceDocumentId: fromPath },
					);
				}
				return fromPath;
			}
		}

		const existingLink = existingLinks.find(
			(link) =>
				link.documentId === maybeId && !claimedDocumentIds.has(link.documentId),
		);
		if (existingLink?.documentId) {
			return existingLink.documentId;
		}

		if (attachment?.fileInfo && knownDocumentIds.length) {
			const versions = await manager.getRepository(DocumentVersion).find({
				where: {
					documentId: In(knownDocumentIds),
				},
				select: { documentId: true, fileInfo: true, versionNumber: true },
				order: { versionNumber: "DESC" },
			});

			const attachmentPath = String(attachment.fileInfo.fileName ?? "");
			const pathHits = [
				...new Set(
					versions
						.filter((version) => attachmentPath.includes(version.documentId))
						.map((version) => version.documentId),
				),
			].filter((id) => !claimedDocumentIds.has(id));
			if (pathHits.length === 1) {
				if (attachment.id) {
					await safeSave(
						manager.getRepository(RecordAttachment),
						{ id: attachment.id },
						{ sourceDocumentId: pathHits[0] },
					);
				}
				return pathHits[0];
			}

			const attachmentName = String(
				attachment.fileInfo.originalname ?? attachment.fileInfo.fileName ?? "",
			).toLowerCase();
			if (attachmentName) {
				const nameHits = [
					...new Set(
						versions
							.filter((version) => {
								const versionName = String(
									version.fileInfo?.originalname ??
										version.fileInfo?.fileName ??
										"",
								).toLowerCase();
								return (
									!!versionName &&
									(attachmentName === versionName ||
										attachmentName.includes(version.documentId))
								);
							})
							.map((version) => version.documentId),
					),
				].filter((id) => !claimedDocumentIds.has(id));
				// Only accept an unambiguous name match — never collapse two
				// Travel Advance forms that share an upload filename onto one doc.
				if (nameHits.length === 1) {
					if (attachment.id) {
						await safeSave(
							manager.getRepository(RecordAttachment),
							{ id: attachment.id },
							{ sourceDocumentId: nameHits[0] },
						);
					}
					return nameHits[0];
				}
			}
		}

		// Match by attachment originalname against Document.name for linked docs.
		if (attachment?.fileInfo && knownDocumentIds.length) {
			const documents = await manager.getRepository(Document).find({
				where: { id: In(knownDocumentIds) },
				select: { id: true, name: true },
			});
			const attachmentName = String(attachment.fileInfo.originalname ?? "")
				.replace(/\.(docx|pdf)$/i, "")
				.trim()
				.toLowerCase();
			if (attachmentName) {
				const nameHits = documents
					.filter((document) => {
						const docName = (document.name?.en || document.name?.am || "")
							.trim()
							.toLowerCase();
						return !!docName && docName === attachmentName;
					})
					.map((document) => document.id)
					.filter((id) => !claimedDocumentIds.has(id));
				if (nameHits.length === 1) {
					if (attachment.id) {
						await safeSave(
							manager.getRepository(RecordAttachment),
							{ id: attachment.id },
							{ sourceDocumentId: nameHits[0] },
						);
					}
					return nameHits[0];
				}
			}
		}

		throw new BadRequestException("document_not_found");
	}

	private async assertDmsLinksMatchRequestType(
		manager: EntityManager,
		links: CreateRequestRecordDto["dmsLinks"],
		requestTypeKey: ERequestFormType,
		bundleMode?: ERequestFormBundleMode | null,
	): Promise<Map<string, ERequestFormType | null>> {
		if (!links?.length) {
			return new Map();
		}

		const documentIds = [...new Set(links.map((link) => link.documentId))];
		const documents = await manager.getRepository(Document).find({
			where: { id: In(documentIds) },
		});

		const byId = new Map(documents.map((doc) => [doc.id, doc] as const));
		const effectiveTypes = new Map<string, ERequestFormType | null>();

		for (const link of links) {
			const doc = byId.get(link.documentId);
			if (!doc) {
				throw new BadRequestException("document_not_found");
			}
			const documentType = doc.requestFormType as ERequestFormType | null;
			if (
				link.requestFormType &&
				documentType &&
				link.requestFormType !== documentType
			) {
				throw new BadRequestException(
					`bundled_form_request_type_mismatch:${link.documentId}`,
				);
			}
			let effectiveType = link.requestFormType ?? documentType ?? null;

			if (isLetterBundleMode(bundleMode)) {
				if (link.role === ERecordDmsLinkRole.SUMMARY) {
					effectiveType ??= requestTypeKey;
					if (effectiveType !== requestTypeKey) {
						throw new BadRequestException(
							`summary_request_form_type_mismatch:${link.documentId}`,
						);
					}
				}
				if (link.role === ERecordDmsLinkRole.PRIMARY_FORM && !effectiveType) {
					throw new BadRequestException(
						`bundled_primary_form_request_type_required:${link.documentId}`,
					);
				}
				effectiveTypes.set(link.documentId, effectiveType);
				continue;
			}

			// Supporting docs may come from another request-form type
			// (e.g. payment_request forms attached to a payment_summary / memo letter).
			if (link.role === ERecordDmsLinkRole.ATTACHMENT) {
				effectiveTypes.set(link.documentId, effectiveType);
				continue;
			}

			// Primary / summary forms must match the workflow being submitted.
			effectiveType ??= requestTypeKey;
			if (effectiveType !== requestTypeKey) {
				throw new BadRequestException("request_form_type_mismatch");
			}
			effectiveTypes.set(link.documentId, effectiveType);
		}
		return effectiveTypes;
	}
}
