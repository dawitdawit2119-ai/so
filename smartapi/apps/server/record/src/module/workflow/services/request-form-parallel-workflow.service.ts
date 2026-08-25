import { Document } from "@/so/entities/dms/document/document.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RequestFormDocumentWorkflow } from "@/so/entities/record/workflow/request-form-document-workflow.entity";
import { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { ERecordViewerType } from "@/so/utils/enums/statuses/record-type.enum";
import {
	ERecordDmsLinkRole,
	ERecordWorkflowKind,
	ERequestFormDocumentWorkflowStatus,
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
	ERequestFormType,
} from "@/so/utils/enums/statuses/request-form.enum";
import { EOutgoingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { BadRequestException, Injectable } from "@nestjs/common";
import { resolveWorkflowStepSignatureSlot } from "src/utils/request-form-signature-slot.util";
import { isHandoffToSummaryStepAction } from "src/utils/request-form-workflow-mode.util";
import { EntityManager, In, IsNull, Not } from "typeorm";
import {
	hasRequestFormMergeOrderCycle,
	isRequestFormMergeStageReady,
	requestFormInteractiveSteps,
	requestFormMergeKey,
	requestFormMergeStageGroupKey,
} from "../../../utils/request-form-parallel-grouping.util";
import type { InstanceActionDto } from "../dtos/outgoing-instance.dto";
import { RecordViewerRepository } from "../repositories/record-viewer.repository";
import { FormSignatureStampService } from "./form-signature-stamp.service";
import { RequestFormStepDocumentAccessService } from "./request-form-step-document-access.service";

type TLoadedBranch = RequestFormDocumentWorkflow & {
	currentStepDefinition: WorkflowStepDefinition;
	workflowDefinition: WorkflowDefinition;
	recordDmsLink: RecordDmsLink;
};

export type TParallelWorkflowScopeDocument = {
	documentWorkflowId: string;
	documentId: string;
	documentName: Document["name"] | null;
	sourceRecordId?: string | null;
	role: string;
	currentStep: WorkflowStepDefinition;
	workflowDefinition: WorkflowDefinition;
};

export type TParallelWorkflowScope = {
	isDocumentGroup: true;
	documentWorkflowIds: string[];
	documentIds: string[];
	sourceRecordIds: string[];
	mergeKey: string;
	/** First branch step action — legacy hint when all docs share one action. */
	stepAction: ERequestFormStepAction;
	/** Distinct step actions across grouped documents. */
	stepActions: ERequestFormStepAction[];
	documents: TParallelWorkflowScopeDocument[];
};

export type TParallelAdvanceResult = {
	handled: boolean;
	allCompleted?: boolean;
	sentToAdjustment?: boolean;
	rejected?: boolean;
	createdInstances?: OutgoingInstance[];
	checkerLetterAssets?: {
		signatureId: string;
		stampId: string | null;
	};
};

/**
 * Runs independent document routes inside one internal memo while exposing
 * compatible ready branches as one OutgoingInstance/inbox item.
 */
@Injectable()
export class RequestFormParallelWorkflowService {
	constructor(
		private readonly formSignatureStampService: FormSignatureStampService,
		private readonly recordViewerRepository: RecordViewerRepository,
		private readonly requestFormStepDocumentAccessService: RequestFormStepDocumentAccessService,
	) {}

	async initialize(
		manager: EntityManager,
		payload: {
			recordId: string;
			memoWorkflowDefinitionId: string;
		},
	): Promise<OutgoingInstance[]> {
		await this.lockRecordWorkflow(manager, payload.recordId);
		const linkRepo = manager.getRepository(RecordDmsLink);
		const allLinks = await linkRepo.find({
			where: { recordId: payload.recordId },
			order: { isPrimary: "DESC", createdAt: "ASC" },
		});
		if (!allLinks.length) {
			return [];
		}
		const linkedDocuments = await manager.getRepository(Document).find({
			where: { id: In(allLinks.map((link) => link.documentId)) },
			select: { id: true, requestFormType: true },
		});
		const dmsRequestFormTypeByDocumentId = new Map(
			linkedDocuments.map((document) => [
				document.id,
				document.requestFormType,
			]),
		);
		const requestFormTypeForLink = (link: RecordDmsLink) =>
			link.requestFormType ??
			dmsRequestFormTypeByDocumentId.get(link.documentId) ??
			null;
		const links = allLinks.filter(
			(link) =>
				link.role === ERecordDmsLinkRole.PRIMARY_FORM ||
				link.role === ERecordDmsLinkRole.SUMMARY ||
				Boolean(requestFormTypeForLink(link)),
		);
		if (!links.length) {
			return [];
		}

		const branchRepo = manager.getRepository(RequestFormDocumentWorkflow);
		await branchRepo.delete({ recordId: payload.recordId });
		const record = await manager.getRepository(Record).findOne({
			where: { id: payload.recordId },
			select: {
				id: true,
				unitId: true,
				workflowDefinitionId: true,
				requestFormBudgetFillerPositionId: true,
			},
		});
		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		const definitions = new Map<string, WorkflowDefinition>();
		const branchDefinitions: WorkflowDefinition[] = [];
		const memoDefinition = await this.loadDefinition(
			manager,
			payload.memoWorkflowDefinitionId,
		);
		definitions.set(memoDefinition.id, memoDefinition);

		for (const link of links) {
			// An explicit document override always wins. When absent, retain the
			// established type/source/global route resolution below.
			if (link.workflowDefinitionId) {
				let definition = definitions.get(link.workflowDefinitionId);
				if (!definition) {
					definition = await this.loadDefinition(
						manager,
						link.workflowDefinitionId,
					);
					definitions.set(definition.id, definition);
				}
				const firstStep = requestFormInteractiveSteps(definition)[0];
				if (!firstStep) {
					throw new BadRequestException("workflow_definition_has_no_steps");
				}
				branchDefinitions.push(definition);
				await branchRepo.save(
					branchRepo.create({
						recordId: payload.recordId,
						recordDmsLinkId: link.id,
						documentId: link.documentId,
						workflowDefinitionId: definition.id,
						currentStepDefinitionId: firstStep.id,
						currentPositionId: this.resolveEffectivePositionId(
							record,
							definition.id,
							firstStep,
						),
						status: ERequestFormDocumentWorkflowStatus.WAITING,
						isRequired: true,
					}),
				);
				continue;
			}
			const source = await this.resolveSourceWorkflow(
				manager,
				payload.recordId,
				link.documentId,
			);
			const documentRequestFormType = requestFormTypeForLink(link) as
				| ERequestFormType
				| null
				| undefined;
			if (
				link.role === ERecordDmsLinkRole.PRIMARY_FORM &&
				!documentRequestFormType &&
				!source?.workflowDefinitionId
			) {
				throw new BadRequestException(
					`bundled_primary_form_request_type_required:${link.documentId}`,
				);
			}
			const hasDistinctDocumentType =
				!!documentRequestFormType &&
				documentRequestFormType !== memoDefinition.requestTypeKey;
			const usesMemoDocumentType =
				documentRequestFormType === memoDefinition.requestTypeKey;
			const documentTypeDefinitionId = hasDistinctDocumentType
				? await this.resolveDocumentTypeWorkflowDefinitionId(manager, {
						unitId: record.unitId,
						documentRequestFormType,
						memoDefinition,
					})
				: null;
			const definitionId = usesMemoDocumentType
				? payload.memoWorkflowDefinitionId
				: (documentTypeDefinitionId ??
					source?.workflowDefinitionId ??
					payload.memoWorkflowDefinitionId);
			let definition = definitions.get(definitionId);
			if (!definition) {
				definition = await this.loadDefinition(manager, definitionId);
				definitions.set(definition.id, definition);
			}

			const firstStep = requestFormInteractiveSteps(definition)[0];
			if (!firstStep) {
				throw new BadRequestException("workflow_definition_has_no_steps");
			}
			branchDefinitions.push(definition);

			await branchRepo.save(
				branchRepo.create({
					recordId: payload.recordId,
					recordDmsLinkId: link.id,
					documentId: link.documentId,
					sourceRecordId: source?.id ?? null,
					workflowDefinitionId: definition.id,
					currentStepDefinitionId: firstStep.id,
					currentPositionId: this.resolveEffectivePositionId(
						record,
						definition.id,
						firstStep,
					),
					status: ERequestFormDocumentWorkflowStatus.WAITING,
					isRequired: true,
				}),
			);
		}
		if (hasRequestFormMergeOrderCycle(branchDefinitions)) {
			throw new BadRequestException("document_workflow_merge_order_cycle");
		}

		await safeSave(
			manager.getRepository(Record),
			{ id: payload.recordId },
			{ statusKey: RecordStatusLabel[ERecordStatus.SUBMITTED] },
		);

		await this.requestFormStepDocumentAccessService.sync(
			manager,
			payload.recordId,
		);

		return this.createReadyGroups(manager, payload.recordId);
	}

	/**
	 * A directly linked DMS form has no attachment-shell source record. In that
	 * case its own requestFormType must select its route; otherwise every linked
	 * document incorrectly inherits the memo/summary workflow and document-only
	 * tail steps (for example Settlement final approval) can never run.
	 */
	private async resolveDocumentTypeWorkflowDefinitionId(
		manager: EntityManager,
		payload: {
			unitId: string;
			documentRequestFormType?: ERequestFormType | null;
			memoDefinition: WorkflowDefinition;
		},
	): Promise<string | null> {
		if (
			!payload.documentRequestFormType ||
			payload.documentRequestFormType === payload.memoDefinition.requestTypeKey
		) {
			return null;
		}

		const repository = manager.getRepository(WorkflowDefinition);
		// A document entering a letter bundle must use the route for the bundle's
		// submission mode. Preferring attachment_only here selected the phase-1
		// handoff route, whose last interactive step is HR, so Settlement was
		// incorrectly completed instead of advancing to final Finance approval.
		const matchingBundleMode = await repository.findOne({
			where: {
				unitId: payload.unitId,
				recordId: IsNull(),
				requestTypeKey: payload.documentRequestFormType,
				submissionMode: payload.memoDefinition.submissionMode,
				isActive: true,
			},
			select: { id: true },
			order: { updatedAt: "DESC" },
		});
		if (matchingBundleMode?.id) {
			return matchingBundleMode.id;
		}

		const anyActiveDefinition = await repository.findOne({
			where: {
				unitId: payload.unitId,
				recordId: IsNull(),
				requestTypeKey: payload.documentRequestFormType,
				isActive: true,
			},
			select: { id: true },
			order: { updatedAt: "DESC" },
		});
		if (!anyActiveDefinition?.id) {
			throw new BadRequestException(
				`workflow_definition_not_found_for_document_type:${payload.documentRequestFormType}`,
			);
		}
		return anyActiveDefinition.id;
	}

	async isParallelInstance(
		manager: EntityManager,
		instanceId: string,
	): Promise<boolean> {
		return manager.getRepository(RequestFormDocumentWorkflow).exists({
			where: { outgoingInstanceId: instanceId },
		});
	}

	async getScope(
		manager: EntityManager,
		instanceId: string,
	): Promise<TParallelWorkflowScope | null> {
		const branches = await this.loadInstanceBranches(
			manager,
			instanceId,
			false,
		);
		if (!branches.length) {
			return null;
		}
		const step = branches[0].currentStepDefinition;
		const stepActions = [
			...new Set(branches.map((branch) => branch.currentStepDefinition.action)),
		];
		const documents = await manager.getRepository(Document).find({
			where: { id: In(branches.map((branch) => branch.documentId)) },
			select: { id: true, name: true },
		});
		const documentNameById = new Map(
			documents.map((document) => [document.id, document.name]),
		);
		return {
			isDocumentGroup: true,
			documentWorkflowIds: branches.map((branch) => branch.id),
			documentIds: branches.map((branch) => branch.documentId),
			sourceRecordIds: branches
				.map((branch) => branch.sourceRecordId)
				.filter((id): id is string => Boolean(id)),
			mergeKey: requestFormMergeKey(step),
			stepAction: step.action,
			stepActions,
			documents: branches.map((branch) => ({
				documentWorkflowId: branch.id,
				documentId: branch.documentId,
				documentName: documentNameById.get(branch.documentId) ?? null,
				sourceRecordId: branch.sourceRecordId ?? null,
				role: branch.recordDmsLink.role,
				currentStep: branch.currentStepDefinition,
				workflowDefinition: branch.workflowDefinition,
			})),
		};
	}

	async enrichInstances(
		manager: EntityManager,
		instances: OutgoingInstance[],
	): Promise<void> {
		await Promise.all(
			instances.map(async (instance) => {
				if (!instance.id) return;
				const scope = await this.getScope(manager, instance.id);
				if (scope) {
					(
						instance as OutgoingInstance & {
							workflowDocumentScope?: TParallelWorkflowScope;
						}
					).workflowDocumentScope = scope;
				}
			}),
		);
	}

	async advance(
		manager: EntityManager,
		payload: InstanceActionDto,
		user: TCurrentUser,
		currentContentId: string,
		currentContentVersion: number,
	): Promise<TParallelAdvanceResult> {
		const instanceSnapshot = await manager
			.getRepository(OutgoingInstance)
			.findOne({
				where: { id: payload.instanceId },
				select: { id: true, recordId: true },
			});
		if (!instanceSnapshot) {
			throw new BadRequestException("instance_not_found");
		}
		await this.lockRecordWorkflow(manager, instanceSnapshot.recordId);
		const instance = await manager.getRepository(OutgoingInstance).findOne({
			where: { id: payload.instanceId },
			lock: { mode: "pessimistic_write" },
		});
		if (!instance || instance.status !== EOutgoingWorkflowStatus.ACTIVE) {
			throw new BadRequestException("instance_not_active");
		}
		const branches = await this.loadInstanceBranches(
			manager,
			payload.instanceId,
			true,
		);
		if (!branches.length) {
			return { handled: false };
		}

		if (branches[0].currentPositionId !== user.employee.position.id) {
			throw new BadRequestException("user_not_in_current_position");
		}
		this.assertCompatibleGroup(branches);

		if (payload.action === ERecordWorkflowAction.SEND_BACK) {
			await this.finishAllForRecord(
				manager,
				instance.recordId,
				ERequestFormDocumentWorkflowStatus.ADJUSTMENT,
			);
			await this.saveHistory(
				manager,
				instance,
				payload,
				user,
				currentContentId,
				currentContentVersion,
			);
			await this.requestFormStepDocumentAccessService.sync(
				manager,
				instance.recordId,
			);
			return { handled: true, sentToAdjustment: true };
		}

		if (payload.action === ERecordWorkflowAction.REJECT) {
			await this.finishAllForRecord(
				manager,
				instance.recordId,
				ERequestFormDocumentWorkflowStatus.REJECTED,
			);
			await this.saveHistory(
				manager,
				instance,
				payload,
				user,
				currentContentId,
				currentContentVersion,
			);
			await this.requestFormStepDocumentAccessService.sync(
				manager,
				instance.recordId,
			);
			return { handled: true, rejected: true };
		}

		if (payload.action !== ERecordWorkflowAction.APPROVE) {
			throw new BadRequestException("action_not_allowed");
		}

		let checkerLetterAssets:
			| TParallelAdvanceResult["checkerLetterAssets"]
			| undefined;
		for (const branch of branches) {
			const applied = await this.applyDocumentAction(
				manager,
				branch,
				user,
				instance.id,
				payload,
			);
			checkerLetterAssets ??= applied.checkerLetterAssets;
		}

		await this.saveHistory(
			manager,
			instance,
			payload,
			user,
			currentContentId,
			currentContentVersion,
		);

		const now = new Date();
		const record = await manager.getRepository(Record).findOne({
			where: { id: instance.recordId },
			select: {
				id: true,
				workflowDefinitionId: true,
				requestFormBudgetFillerPositionId: true,
			},
		});
		if (!record) {
			throw new BadRequestException("record_not_found");
		}
		for (const branch of branches) {
			const next = this.nextInteractiveStep(branch);
			if (next) {
				branch.currentStepDefinitionId = next.id;
				branch.currentStepDefinition = next;
				branch.currentPositionId = this.resolveEffectivePositionId(
					record,
					branch.workflowDefinitionId,
					next,
				);
				branch.status = ERequestFormDocumentWorkflowStatus.WAITING;
				branch.completedAt = null;
			} else {
				branch.currentStepDefinitionId = null;
				branch.status = ERequestFormDocumentWorkflowStatus.COMPLETED;
				branch.completedAt = now;
			}
			branch.outgoingInstanceId = null;
		}
		await manager.getRepository(RequestFormDocumentWorkflow).save(branches);
		await this.finishInstance(manager, instance, user);

		const remaining = await manager
			.getRepository(RequestFormDocumentWorkflow)
			.count({
				where: {
					recordId: instance.recordId,
					isRequired: true,
					status: Not(ERequestFormDocumentWorkflowStatus.COMPLETED),
				},
			});
		await this.requestFormStepDocumentAccessService.sync(
			manager,
			instanceSnapshot.recordId,
		);

		if (remaining === 0) {
			return {
				handled: true,
				allCompleted: true,
				createdInstances: [],
				checkerLetterAssets,
			};
		}

		const createdInstances = await this.createReadyGroups(
			manager,
			instance.recordId,
		);
		return { handled: true, createdInstances, checkerLetterAssets };
	}

	async getBranchesForInstance(
		manager: EntityManager,
		instanceId: string,
	): Promise<TLoadedBranch[]> {
		return this.loadInstanceBranches(manager, instanceId, false);
	}

	/**
	 * A document's version chain has exactly one writer. Every workflow write
	 * (stamp, sign, finalize) re-renders and sets a new `isLatest` for the whole
	 * document, so two records with live branches on the same document overwrite
	 * each other — the receiver gets one record's PDF while DMS shows the other
	 * record's stale render.
	 *
	 * An attachment-only *shell* record exists only to route the document
	 * (see resolveSourceWorkflow); once the document is bundled, the bundle is
	 * the workflow, so the shell's branches are closed here. Any other record
	 * with a live branch is a real conflict and the link is refused — the user
	 * finishes or withdraws that workflow first.
	 */
	async assertDocumentsNotInAnotherLiveWorkflow(
		manager: EntityManager,
		recordId: string,
		documentIds: string[],
	): Promise<void> {
		const ids = [...new Set(documentIds.filter(Boolean))];
		if (!ids.length) {
			return;
		}
		const clashes = await manager
			.getRepository(RequestFormDocumentWorkflow)
			.createQueryBuilder("branch")
			.innerJoin(Record, "record", "record.id = branch.recordId")
			.select("branch.documentId", "documentId")
			.addSelect("branch.recordId", "recordId")
			.addSelect("record.isRequestFormAttachmentShell", "isShell")
			.where("branch.documentId IN (:...ids)", { ids })
			.andWhere("branch.recordId <> :recordId", { recordId })
			.andWhere("branch.status IN (:...live)", {
				live: [
					ERequestFormDocumentWorkflowStatus.WAITING,
					ERequestFormDocumentWorkflowStatus.ACTIVE,
				],
			})
			.getRawMany<{ documentId: string; recordId: string; isShell: boolean }>();
		if (!clashes.length) {
			return;
		}

		const conflicts = clashes.filter((row) => !row.isShell);
		if (conflicts.length) {
			const detail = conflicts
				.map((row) => `${row.documentId}@${row.recordId}`)
				.join(",");
			throw new BadRequestException(
				`document_in_another_active_workflow:${detail}`,
			);
		}

		// Close the shell's branches and instances so it can never write the
		// document again. Its record status is left alone — a shell is not a
		// user-facing record.
		for (const shellRecordId of new Set(clashes.map((row) => row.recordId))) {
			await this.rejectAllForRecord(manager, shellRecordId);
		}
	}

	/** Administrative bulk rejection before editing a workflow definition. */
	async rejectAllForRecord(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		await this.lockRecordWorkflow(manager, recordId);
		await this.finishAllForRecord(
			manager,
			recordId,
			ERequestFormDocumentWorkflowStatus.REJECTED,
		);
		await this.requestFormStepDocumentAccessService.sync(manager, recordId);
	}

	private async createReadyGroups(
		manager: EntityManager,
		recordId: string,
	): Promise<OutgoingInstance[]> {
		const branches = await this.loadIncompleteBranches(manager, recordId);
		if (!branches.length) {
			return [];
		}

		const eligible = branches.filter(
			(branch) =>
				branch.status === ERequestFormDocumentWorkflowStatus.WAITING &&
				isRequestFormMergeStageReady(branch, branches),
		);
		const grouped = new Map<string, TLoadedBranch[]>();
		for (const branch of eligible) {
			const key = requestFormMergeStageGroupKey(this.effectiveStep(branch));
			const list = grouped.get(key) ?? [];
			list.push(branch);
			grouped.set(key, list);
		}

		const instances: OutgoingInstance[] = [];
		for (const group of grouped.values()) {
			const step = group[0].currentStepDefinition;
			const currentPositionId = group[0].currentPositionId;
			const instance = await manager.getRepository(OutgoingInstance).save(
				manager.getRepository(OutgoingInstance).create({
					recordId,
					currentStepId: currentPositionId,
					currentStepDefinitionId: step.id,
					status: EOutgoingWorkflowStatus.ACTIVE,
					isCurrent: true,
				}),
			);
			for (const branch of group) {
				branch.outgoingInstanceId = instance.id;
				branch.status = ERequestFormDocumentWorkflowStatus.ACTIVE;
			}
			await manager.getRepository(RequestFormDocumentWorkflow).save(group);
			await this.recordViewerRepository.includeApproverAsViewer(
				manager,
				[currentPositionId],
				ERecordViewerType.APPROVER,
				recordId,
			);
			instances.push(instance);
		}
		return instances;
	}

	private async loadIncompleteBranches(
		manager: EntityManager,
		recordId: string,
	): Promise<TLoadedBranch[]> {
		return manager.getRepository(RequestFormDocumentWorkflow).find({
			where: {
				recordId,
				status: In([
					ERequestFormDocumentWorkflowStatus.WAITING,
					ERequestFormDocumentWorkflowStatus.ACTIVE,
				]),
			},
			relations: {
				currentStepDefinition: true,
				workflowDefinition: { steps: true },
				recordDmsLink: true,
			},
			order: { createdAt: "ASC" },
		}) as Promise<TLoadedBranch[]>;
	}

	private async loadInstanceBranches(
		manager: EntityManager,
		instanceId: string,
		lock: boolean,
	): Promise<TLoadedBranch[]> {
		const where = {
			outgoingInstanceId: instanceId,
			status: ERequestFormDocumentWorkflowStatus.ACTIVE,
		};

		// PostgreSQL cannot apply FOR UPDATE to the nullable sides of the LEFT
		// JOINs TypeORM emits for relations. Lock the workflow rows first, then
		// load their related data while those rows remain locked in this transaction.
		if (lock) {
			const lockedBranches = await manager
				.getRepository(RequestFormDocumentWorkflow)
				.find({
					where,
					select: { id: true },
					lock: { mode: "pessimistic_write" },
				});
			if (!lockedBranches.length) {
				return [];
			}

			return manager.getRepository(RequestFormDocumentWorkflow).find({
				where: { id: In(lockedBranches.map((branch) => branch.id)) },
				relations: {
					currentStepDefinition: true,
					workflowDefinition: { steps: true },
					recordDmsLink: true,
				},
				order: { createdAt: "ASC" },
			}) as Promise<TLoadedBranch[]>;
		}

		return manager.getRepository(RequestFormDocumentWorkflow).find({
			where,
			relations: {
				currentStepDefinition: true,
				workflowDefinition: { steps: true },
				recordDmsLink: true,
			},
			order: { createdAt: "ASC" },
		}) as Promise<TLoadedBranch[]>;
	}

	private nextInteractiveStep(
		branch: TLoadedBranch,
	): WorkflowStepDefinition | null {
		const steps = requestFormInteractiveSteps(branch.workflowDefinition);
		const index = steps.findIndex(
			(step) => step.id === branch.currentStepDefinitionId,
		);
		return index < 0 ? null : (steps[index + 1] ?? null);
	}

	private assertCompatibleGroup(branches: TLoadedBranch[]): void {
		const expected = requestFormMergeStageGroupKey(
			this.effectiveStep(branches[0]),
		);
		if (
			branches.some(
				(branch) =>
					requestFormMergeStageGroupKey(this.effectiveStep(branch)) !==
					expected,
			)
		) {
			throw new BadRequestException("document_workflow_group_mismatch");
		}
	}

	private async applyDocumentAction(
		manager: EntityManager,
		branch: TLoadedBranch,
		user: TCurrentUser,
		outgoingInstanceId: string,
		payload: InstanceActionDto,
	): Promise<{
		checkerLetterAssets?: TParallelAdvanceResult["checkerLetterAssets"];
	}> {
		const step = branch.currentStepDefinition;
		if (step.action === ERequestFormStepAction.FILL_BUDGET) {
			if (
				!branch.recordDmsLink.formFields?.budgetCode?.trim() ||
				!branch.recordDmsLink.formFields?.budgetAvailabilityCheckedBy?.trim()
			) {
				throw new BadRequestException(
					`budget_fields_required_before_advance:${branch.documentId}`,
				);
			}
			return {};
		}

		if (step.action === ERequestFormStepAction.SIGN) {
			await this.formSignatureStampService.signConfiguredStep(manager, {
				recordId: branch.recordId,
				workflowStepDefinitionId: step.id,
				user,
				outgoingInstanceId,
				documentId: branch.documentId,
			});
			return {};
		}

		if (step.action === ERequestFormStepAction.WRITE) {
			await this.formSignatureStampService.writeConfiguredStep(manager, {
				recordId: branch.recordId,
				workflowStepDefinitionId: step.id,
				documentId: branch.documentId,
				value: payload.writeValues?.find(
					(value) => value.documentId === branch.documentId,
				)?.value,
				outgoingInstanceId,
			});
			return {};
		}

		const slot = resolveWorkflowStepSignatureSlot(
			step.action,
			step.signatureSlot,
			step.key,
		);
		if (!slot) {
			return {};
		}
		const stamped = await this.formSignatureStampService.stampOnForward(
			manager,
			{
				recordId: branch.recordId,
				documentId: branch.documentId,
				slot,
				user,
				outgoingInstanceId,
				workflowStepDefinitionId: step.id,
			},
		);
		return slot === ERequestFormSignatureSlot.CHECKED_BY
			? {
					checkerLetterAssets: {
						signatureId: stamped.signatureId,
						stampId: stamped.stampId,
					},
				}
			: {};
	}

	private async resolveSourceWorkflow(
		manager: EntityManager,
		memoRecordId: string,
		documentId: string,
	): Promise<Pick<
		Record,
		"id" | "workflowDefinitionId" | "requestTypeKey"
	> | null> {
		const link = await manager
			.getRepository(RecordDmsLink)
			.createQueryBuilder("link")
			.innerJoinAndSelect("link.record", "record")
			.where("link.documentId = :documentId", { documentId })
			.andWhere("link.recordId <> :memoRecordId", { memoRecordId })
			.andWhere("record.workflowKind = :workflowKind", {
				workflowKind: ERecordWorkflowKind.REQUEST_FORM,
			})
			.andWhere("record.isRequestFormAttachmentShell = true")
			.andWhere("record.workflowDefinitionId IS NOT NULL")
			.orderBy("link.createdAt", "DESC")
			.getOne();
		return link?.record
			? {
					id: link.record.id,
					workflowDefinitionId: link.record.workflowDefinitionId,
					requestTypeKey: link.record.requestTypeKey,
				}
			: null;
	}

	private async loadDefinition(
		manager: EntityManager,
		definitionId: string,
	): Promise<WorkflowDefinition> {
		const definition = await manager.getRepository(WorkflowDefinition).findOne({
			where: { id: definitionId },
			relations: { steps: true },
			order: { steps: { stepOrder: "ASC" } },
		});
		const activeSteps =
			definition?.steps?.filter((step) => step.isActive !== false) ?? [];
		if (!activeSteps.length) {
			throw new BadRequestException("workflow_definition_not_found");
		}
		definition.steps = activeSteps;
		return definition;
	}

	private async finishAllForRecord(
		manager: EntityManager,
		recordId: string,
		status:
			| ERequestFormDocumentWorkflowStatus.ADJUSTMENT
			| ERequestFormDocumentWorkflowStatus.REJECTED,
	): Promise<void> {
		const branchRepo = manager.getRepository(RequestFormDocumentWorkflow);
		const branches = await branchRepo.find({ where: { recordId } });
		const instanceIds = branches
			.map((branch) => branch.outgoingInstanceId)
			.filter((id): id is string => Boolean(id));
		if (instanceIds.length) {
			await manager.getRepository(OutgoingInstance).update(
				{ id: In(instanceIds) },
				{
					status: EOutgoingWorkflowStatus.FINISHED,
					isCurrent: false,
					currentStepId: null,
					currentStepDefinitionId: null,
				},
			);
		}
		await branchRepo.update({ recordId }, { status, outgoingInstanceId: null });
	}

	private async finishInstance(
		manager: EntityManager,
		instance: OutgoingInstance,
		user: TCurrentUser,
	): Promise<void> {
		const now = new Date();
		await manager.getRepository(OutgoingInstance).update(
			{ id: instance.id },
			{
				status: EOutgoingWorkflowStatus.FINISHED,
				isCurrent: false,
				currentStepId: null,
				currentStepDefinitionId: null,
				completedAt: now,
				amharicCompletedAt: await formatEthiopianDateAmharic(now.getTime()),
				completedById: user.employee.position.isDelegate
					? user.employee.position.delegatorId
					: user.employee.position.employeePositionId,
				onReview: false,
				reviewStartDate: null,
				amharicReviewStartDate: null,
			},
		);
	}

	private async saveHistory(
		manager: EntityManager,
		instance: OutgoingInstance,
		payload: InstanceActionDto,
		user: TCurrentUser,
		recordContentId: string,
		version: number,
	): Promise<void> {
		await manager.getRepository(OutgoingHistory).save({
			amharicCreatedAt: await formatEthiopianDateAmharic(Date.now()),
			action: payload.action,
			employeePositionId: user.employee.position.isDelegate
				? user.employee.position.delegatorId
				: user.employee.position.employeePositionId,
			delegatorEmployeePositionId: user.employee.position.isDelegate
				? user.employee.position.employeePositionId
				: undefined,
			positionId: user.employee.position.id,
			comment: payload.comment,
			isCurrent: true,
			recordContentId,
			outgoingInstanceId: instance.id,
			isWithDelegation: user.employee.position.isDelegate,
			recordId: instance.recordId,
			version,
			amharicReviewStartDate: instance.amharicReviewStartDate,
			reviewStartDate: instance.reviewStartDate,
		});
	}

	private async lockRecordWorkflow(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		await manager.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
			`request-form-document-workflow:${recordId}`,
		]);
	}

	private effectiveStep(branch: TLoadedBranch): WorkflowStepDefinition {
		return {
			...branch.currentStepDefinition,
			positionId: branch.currentPositionId,
		};
	}

	private resolveEffectivePositionId(
		record: Pick<
			Record,
			"workflowDefinitionId" | "requestFormBudgetFillerPositionId"
		>,
		branchDefinitionId: string,
		step: WorkflowStepDefinition,
	): string {
		if (
			branchDefinitionId === record.workflowDefinitionId &&
			step.action === ERequestFormStepAction.FILL_BUDGET &&
			record.requestFormBudgetFillerPositionId
		) {
			return record.requestFormBudgetFillerPositionId;
		}
		return step.positionId;
	}
}
