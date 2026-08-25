import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { UnitConfiguration } from "@/so/entities/iam/organization-structure/unit-configuration.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RequestFormDocumentWorkflow } from "@/so/entities/record/workflow/request-form-document-workflow.entity";
import { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EPositionTypeKey } from "@/so/utils/enums/seed.enum";
import {
	ERequestFormBundleMode,
	ERequestFormCompletionMode,
	ERequestFormDocumentAccess,
	ERequestFormDocumentWorkflowStatus,
	ERequestFormSignAlignment,
	ERequestFormSignComponent,
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
	ERequestFormSubmissionMode,
	ERequestFormType,
	TRequestFormSignConfig,
	TRequestFormWriteConfig,
} from "@/so/utils/enums/statuses/request-form.enum";
import { EOutgoingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { signatureSlotForStepAction } from "src/utils/request-form-signature-slot.util";
import {
	isHandoffToSummaryStepAction,
	syncDefinitionHandoffFromSteps,
} from "src/utils/request-form-workflow-mode.util";
import { EntityManager, In, IsNull, Repository } from "typeorm";
import {
	CreateWorkflowDefinitionDto,
	UpdateWorkflowDefinitionDto,
	WorkflowStepDefinitionDto,
} from "../dtos/workflow-definition.dto";

export type TResolvedWorkflowStep = {
	currentStepId: string;
	currentStepDefinitionId: string;
	skippedPositionId: null;
};

type TDefaultStepTemplate = Omit<WorkflowStepDefinitionDto, "positionId"> & {
	positionTypeKey: EPositionTypeKey;
};

@Injectable()
export class WorkflowDefinitionRepository {
	constructor(
		@InjectRepository(WorkflowDefinition)
		private readonly definitionRepo: Repository<WorkflowDefinition>,
		@InjectRepository(WorkflowStepDefinition)
		private readonly stepRepo: Repository<WorkflowStepDefinition>,
	) {}

	async assertRequestFormEnabled(
		unitId: string,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager
			? manager.getRepository(UnitConfiguration)
			: this.definitionRepo.manager.getRepository(UnitConfiguration);
		const config = await repo.findOne({
			where: { unitId },
			select: { id: true, canUseRequestFormWorkflow: true },
		});
		if (!config) {
			throw new BadRequestException("unit_configuration_not_found");
		}
		if (!config.canUseRequestFormWorkflow) {
			throw new BadRequestException("request_form_workflow_not_enabled");
		}
	}

	async findActiveGlobalByUnitAndType(
		unitId: string,
		requestTypeKey: ERequestFormType,
		manager?: EntityManager,
		submissionMode?: ERequestFormSubmissionMode,
	): Promise<WorkflowDefinition | null> {
		const repo = manager
			? manager.getRepository(WorkflowDefinition)
			: this.definitionRepo;
		return repo.findOne({
			where: {
				unitId,
				requestTypeKey,
				isActive: true,
				recordId: IsNull(),
				...(submissionMode && { submissionMode }),
			},
			relations: this.stepRelations(),
			order: { steps: { stepOrder: "ASC" } },
		});
	}

	async findByIdWithSteps(
		id: string,
		manager?: EntityManager,
	): Promise<WorkflowDefinition | null> {
		const repo = manager
			? manager.getRepository(WorkflowDefinition)
			: this.definitionRepo;
		return repo.findOne({
			where: { id },
			relations: this.stepRelations(),
			order: { steps: { stepOrder: "ASC" } },
		});
	}

	async findAllGlobalForUnit(unitId: string): Promise<WorkflowDefinition[]> {
		return this.definitionRepo.find({
			where: { unitId, recordId: IsNull() },
			relations: this.stepRelations(),
			order: { steps: { stepOrder: "ASC" } },
		});
	}

	async findRecordWorkflowContext(recordId: string, unitId: string) {
		return this.definitionRepo.manager.getRepository(Record).findOne({
			where: { id: recordId, unitId },
			select: {
				id: true,
				workflowKind: true,
				requestTypeKey: true,
				workflowDefinitionId: true,
				baseWorkflowDefinitionId: true,
			},
		});
	}

	async createGlobalForUnit(
		unitId: string,
		dto: CreateWorkflowDefinitionDto,
		manager?: EntityManager,
	): Promise<WorkflowDefinition> {
		await this.assertRequestFormEnabled(unitId, manager);
		this.assertUniqueStepOrdersAndKeys(dto.steps);
		this.assertSignStepsValid(dto.steps);
		this.assertEditableFieldsValid(dto.steps);
		this.assertHandoffStepsValid(dto.steps);
		await this.assertPositionsInUnit(unitId, dto.steps, manager);

		const defRepo = manager
			? manager.getRepository(WorkflowDefinition)
			: this.definitionRepo;

		const submissionMode =
			dto.submissionMode ?? ERequestFormSubmissionMode.WITH_LETTER;
		const existing = await defRepo.findOne({
			where: {
				unitId,
				requestTypeKey: dto.requestTypeKey,
				submissionMode,
				recordId: IsNull(),
			},
		});
		if (existing) {
			throw new BadRequestException("workflow_definition_already_exists");
		}

		const definition = defRepo.create({
			unitId,
			recordId: null,
			requestTypeKey: dto.requestTypeKey,
			name: dto.name,
			description: dto.description,
			isActive: dto.isActive ?? true,
			submissionMode,
			completionMode:
				dto.completionMode ?? ERequestFormCompletionMode.SEND_TO_RO,
			bundleMode: dto.bundleMode ?? ERequestFormBundleMode.NONE,
			summaryTargetRequestTypeKey: dto.summaryTargetRequestTypeKey ?? null,
			summaryProducerPositionId: dto.summaryProducerPositionId ?? null,
			steps: dto.steps.map((step) => this.mapStepDto(step)),
		});
		syncDefinitionHandoffFromSteps(definition, dto.steps);

		return defRepo.save(definition);
	}

	async createRecordScopedDefinition(
		manager: EntityManager,
		payload: {
			unitId: string;
			recordId: string;
			requestTypeKey: ERequestFormType;
			sourceDefinitionId: string;
			name: LocaleValidationDto;
			steps: WorkflowStepDefinitionDto[];
			submissionMode?: ERequestFormSubmissionMode;
			completionMode?: ERequestFormCompletionMode;
			bundleMode?: ERequestFormBundleMode;
			summaryTargetRequestTypeKey?: ERequestFormType | null;
			summaryProducerPositionId?: string | null;
		},
	): Promise<WorkflowDefinition> {
		this.assertUniqueStepOrdersAndKeys(payload.steps);
		this.assertSignStepsValid(payload.steps);
		this.assertEditableFieldsValid(payload.steps);
		this.assertHandoffStepsValid(payload.steps);
		await this.assertPositionsInUnit(payload.unitId, payload.steps, manager);

		const source = await this.findByIdWithSteps(
			payload.sourceDefinitionId,
			manager,
		);

		const defRepo = manager.getRepository(WorkflowDefinition);
		const definition = defRepo.create({
			unitId: payload.unitId,
			recordId: payload.recordId,
			sourceDefinitionId: payload.sourceDefinitionId,
			requestTypeKey: payload.requestTypeKey,
			name: payload.name,
			isActive: true,
			submissionMode:
				payload.submissionMode ??
				source?.submissionMode ??
				ERequestFormSubmissionMode.WITH_LETTER,
			completionMode:
				payload.completionMode ??
				source?.completionMode ??
				ERequestFormCompletionMode.SEND_TO_RO,
			bundleMode:
				payload.bundleMode ?? source?.bundleMode ?? ERequestFormBundleMode.NONE,
			summaryTargetRequestTypeKey:
				payload.summaryTargetRequestTypeKey ??
				source?.summaryTargetRequestTypeKey ??
				null,
			summaryProducerPositionId:
				payload.summaryProducerPositionId ??
				source?.summaryProducerPositionId ??
				null,
			steps: payload.steps.map((step) => this.mapStepDto(step)),
		});
		syncDefinitionHandoffFromSteps(definition, payload.steps);

		return defRepo.save(definition);
	}

	async updateGlobalDefinition(
		id: string,
		unitId: string,
		dto: UpdateWorkflowDefinitionDto,
		manager?: EntityManager,
	): Promise<WorkflowDefinition> {
		await this.assertRequestFormEnabled(unitId, manager);
		const defRepo = manager
			? manager.getRepository(WorkflowDefinition)
			: this.definitionRepo;
		const stepRepo = manager
			? manager.getRepository(WorkflowStepDefinition)
			: this.stepRepo;

		const definition = await this.findByIdWithSteps(id, manager);
		if (!definition || definition.unitId !== unitId) {
			throw new BadRequestException("workflow_definition_not_found");
		}
		this.assertGlobalDefinition(definition);

		if (dto.name !== undefined) definition.name = dto.name;
		if (dto.description !== undefined) definition.description = dto.description;
		if (dto.isActive !== undefined) definition.isActive = dto.isActive;
		if (dto.submissionMode !== undefined) {
			definition.submissionMode = dto.submissionMode;
		}
		if (dto.completionMode !== undefined) {
			definition.completionMode = dto.completionMode;
		}
		if (dto.bundleMode !== undefined) {
			definition.bundleMode = dto.bundleMode;
		}
		if (dto.summaryTargetRequestTypeKey !== undefined) {
			definition.summaryTargetRequestTypeKey =
				dto.summaryTargetRequestTypeKey ?? null;
		}
		if (dto.summaryProducerPositionId !== undefined) {
			definition.summaryProducerPositionId =
				dto.summaryProducerPositionId ?? null;
		}

		if (dto.steps?.length) {
			const entityManager = manager ?? this.definitionRepo.manager;
			const hasActiveDocumentBranches = await entityManager
				.getRepository(RequestFormDocumentWorkflow)
				.exists({
					where: {
						workflowDefinitionId: id,
						status: In([
							ERequestFormDocumentWorkflowStatus.WAITING,
							ERequestFormDocumentWorkflowStatus.ACTIVE,
						]),
					},
				});
			if (hasActiveDocumentBranches) {
				throw new BadRequestException(
					"workflow_definition_has_active_document_branches",
				);
			}
			const hasActiveOutgoingInstances = await entityManager
				.getRepository(OutgoingInstance)
				.createQueryBuilder("instance")
				.innerJoin("instance.record", "record")
				.where("record.workflowDefinitionId = :definitionId", {
					definitionId: id,
				})
				.andWhere("instance.status = :status", {
					status: EOutgoingWorkflowStatus.ACTIVE,
				})
				.getExists();
			if (hasActiveOutgoingInstances) {
				throw new BadRequestException(
					"workflow_definition_has_active_outgoing_instances",
				);
			}
			this.assertUniqueStepOrdersAndKeys(dto.steps);
			this.assertSignStepsValid(dto.steps);
			this.assertEditableFieldsValid(dto.steps);
			this.assertHandoffStepsValid(dto.steps);
			await this.assertPositionsInUnit(unitId, dto.steps, manager);

			// Preserve step ids so completed workflow branches, histories, and
			// signature rows keep valid foreign-key references. Replacing every
			// step with delete + insert made any previously-used definition
			// impossible to edit.
			const existingByKey = new Map(
				(definition.steps ?? []).map((step) => [step.key, step] as const),
			);
			const requestedKeys = new Set(dto.steps.map((step) => step.key));
			const stepsToRetire = (definition.steps ?? []).filter(
				(step) => step.isActive !== false && !requestedKeys.has(step.key),
			);
			if (stepsToRetire.length) {
				// A retired step must retain its row because historical instances,
				// stamps, and signatures can reference it. Move it out of the active
				// order range so a replacement step can reuse that order.
				let retiredOrder = Math.min(
					0,
					...(definition.steps ?? []).map((step) => step.stepOrder),
				);
				for (const step of stepsToRetire) {
					retiredOrder -= 1;
					await stepRepo.update(
						{ id: step.id },
						{ isActive: false, stepOrder: retiredOrder },
					);
				}
			}

			const stepsToSave = dto.steps.map((step) => {
				const existing = existingByKey.get(step.key);
				return stepRepo.create({
					...(existing?.id ? { id: existing.id } : {}),
					...this.mapStepDto(step),
					isActive: true,
					workflowDefinitionId: id,
				});
			});
			await stepRepo.save(stepsToSave);
			syncDefinitionHandoffFromSteps(definition, dto.steps);
		}

		// Persist the definition without its OneToMany relation. Saving a reduced
		// `definition.steps` collection makes TypeORM treat retired rows as
		// orphans and nullify workflow_definition_id, which is not allowed and
		// would also destroy their historical references.
		const { steps: _steps, ...definitionWithoutSteps } = definition;
		return defRepo.save(definitionWithoutSteps);
	}

	async assertPositionInUnit(
		manager: EntityManager,
		unitId: string,
		positionId: string,
	): Promise<Position> {
		const position = await manager.getRepository(Position).findOne({
			where: { id: positionId, unitId },
			select: { id: true },
		});
		if (!position) {
			throw new BadRequestException("position_not_in_unit");
		}
		return position;
	}

	async resolveInitialDefinedStep(
		manager: EntityManager,
		unitId: string,
		definitionId: string,
	): Promise<TResolvedWorkflowStep> {
		const definition = await this.findByIdWithSteps(definitionId, manager);
		if (!definition?.isActive) {
			throw new BadRequestException("workflow_definition_not_found");
		}
		if (definition.unitId !== unitId) {
			throw new BadRequestException("workflow_definition_unit_mismatch");
		}

		const firstStep = this.activeSteps(definition).sort(
			(a, b) => a.stepOrder - b.stepOrder,
		)[0];
		if (!firstStep) {
			throw new BadRequestException("workflow_definition_has_no_steps");
		}

		await this.assertPositionInUnit(manager, unitId, firstStep.positionId);

		return {
			currentStepId: firstStep.positionId,
			currentStepDefinitionId: firstStep.id,
			skippedPositionId: null,
		};
	}

	async resolveSendBackDefinedStep(
		manager: EntityManager,
		unitId: string,
		definitionId: string,
		options: {
			targetStepKey?: string | null;
			targetPositionId?: string | null;
		},
	): Promise<TResolvedWorkflowStep | null> {
		const definition = await this.findByIdWithSteps(definitionId, manager);
		if (!definition?.isActive) {
			throw new BadRequestException("workflow_definition_not_found");
		}

		const steps = this.activeSteps(definition).sort(
			(a, b) => a.stepOrder - b.stepOrder,
		);

		const targetStep = options.targetStepKey
			? steps.find((step) => step.key === options.targetStepKey)
			: options.targetPositionId
				? steps.find((step) => step.positionId === options.targetPositionId)
				: undefined;

		if (!targetStep) {
			return null;
		}

		await this.assertPositionInUnit(manager, unitId, targetStep.positionId);

		return {
			currentStepId: targetStep.positionId,
			currentStepDefinitionId: targetStep.id,
			skippedPositionId: null,
		};
	}

	async resolveNextDefinedStep(
		manager: EntityManager,
		unitId: string,
		definitionId: string,
		currentStepDefinitionId: string,
	): Promise<TResolvedWorkflowStep | null> {
		const definition = await this.findByIdWithSteps(definitionId, manager);
		if (!definition?.isActive) {
			throw new BadRequestException("workflow_definition_not_found");
		}

		const steps = this.activeSteps(definition).sort(
			(a, b) => a.stepOrder - b.stepOrder,
		);
		const currentIndex = steps.findIndex(
			(s) => s.id === currentStepDefinitionId,
		);
		if (currentIndex < 0) {
			throw new BadRequestException("current_step_definition_not_found");
		}

		const nextStep = steps[currentIndex + 1];
		if (!nextStep) {
			return null;
		}

		// Handoff marker is not an interactive inbox step — completing the
		// previous human step finishes the workflow and runs DMS handoff.
		if (isHandoffToSummaryStepAction(nextStep.action)) {
			return null;
		}

		await this.assertPositionInUnit(manager, unitId, nextStep.positionId);

		return {
			currentStepId: nextStep.positionId,
			currentStepDefinitionId: nextStep.id,
			skippedPositionId: null,
		};
	}

	async getStepById(
		stepDefinitionId: string,
		manager?: EntityManager,
	): Promise<WorkflowStepDefinition | null> {
		const repo = manager
			? manager.getRepository(WorkflowStepDefinition)
			: this.stepRepo;
		return repo.findOne({ where: { id: stepDefinitionId } });
	}

	async findPositionIdByTypeKey(
		unitId: string,
		positionTypeKey: EPositionTypeKey,
		manager?: EntityManager,
	): Promise<string> {
		const em = manager ?? this.definitionRepo.manager;
		const position = await this.resolvePositionByTypeKeyForSeed(
			em,
			unitId,
			positionTypeKey,
		);
		return position.id;
	}

	async buildDefaultStepsForRequestType(
		unitId: string,
		requestTypeKey: ERequestFormType,
		manager?: EntityManager,
	): Promise<WorkflowStepDefinitionDto[]> {
		const em = manager ?? this.definitionRepo.manager;
		const templates =
			requestTypeKey === ERequestFormType.PAYMENT_REQUEST
				? WorkflowDefinitionRepository.defaultPaymentRequestStepTemplates()
				: requestTypeKey === ERequestFormType.MEMO
					? WorkflowDefinitionRepository.defaultMemoStepTemplates()
					: WorkflowDefinitionRepository.defaultPaymentSummaryStepTemplates();
		const steps: WorkflowStepDefinitionDto[] = [];

		for (const template of templates) {
			const position = await this.resolvePositionByTypeKeyForSeed(
				em,
				unitId,
				template.positionTypeKey,
			);
			const { positionTypeKey: _ignored, ...step } = template;
			steps.push({ ...step, positionId: position.id });
		}

		return steps;
	}

	/** @deprecated use buildDefaultStepsForRequestType */
	async buildDefaultStepsForUnit(
		unitId: string,
		manager?: EntityManager,
	): Promise<WorkflowStepDefinitionDto[]> {
		return this.buildDefaultStepsForRequestType(
			unitId,
			ERequestFormType.PAYMENT_SUMMARY,
			manager,
		);
	}

	private static defaultPaymentRequestStepTemplates(): TDefaultStepTemplate[] {
		return [
			{
				order: 1,
				key: "chief_check",
				name: { en: "Checked By", am: "Checked By" },
				positionTypeKey: EPositionTypeKey.TEAM_LEADER,
				action: ERequestFormStepAction.STAMP_CHECKED,
				signatureSlot: ERequestFormSignatureSlot.CHECKED_BY,
			},
			{
				order: 2,
				key: "cos_hr_approve",
				name: { en: "Approved By", am: "Approved By" },
				positionTypeKey: EPositionTypeKey.OFFICE_HEAD,
				action: ERequestFormStepAction.STAMP_APPROVED,
				signatureSlot: ERequestFormSignatureSlot.APPROVED_BY,
			},
			{
				order: 3,
				key: "handoff_to_summary",
				name: { en: "Handoff to Summary", am: "Handoff to Summary" },
				positionTypeKey: EPositionTypeKey.FINANCE,
				action: ERequestFormStepAction.HANDOFF_TO_SUMMARY,
				summaryTargetRequestTypeKey: ERequestFormType.PAYMENT_SUMMARY,
			},
		];
	}

	private static defaultPaymentSummaryStepTemplates(): TDefaultStepTemplate[] {
		return [
			{
				order: 1,
				key: "chief_check",
				name: { en: "Checked By", am: "Checked By" },
				positionTypeKey: EPositionTypeKey.TEAM_LEADER,
				action: ERequestFormStepAction.STAMP_CHECKED,
				signatureSlot: ERequestFormSignatureSlot.CHECKED_BY,
			},
			{
				order: 2,
				key: "finance_budget",
				name: { en: "Finance Budget", am: "Finance Budget" },
				positionTypeKey: EPositionTypeKey.FINANCE,
				action: ERequestFormStepAction.FILL_BUDGET,
			},
			{
				order: 3,
				key: "cos_hr_approve",
				name: { en: "Approved By", am: "Approved By" },
				positionTypeKey: EPositionTypeKey.OFFICE_HEAD,
				action: ERequestFormStepAction.STAMP_APPROVED,
				signatureSlot: ERequestFormSignatureSlot.APPROVED_BY,
			},
			{
				order: 4,
				key: "finance_process",
				name: { en: "Process Payment", am: "Process Payment" },
				positionTypeKey: EPositionTypeKey.FINANCE_EXECUTIVE,
				action: ERequestFormStepAction.PROCESS_PAYMENT,
			},
		];
	}

	private static defaultMemoStepTemplates(): TDefaultStepTemplate[] {
		return [
			{
				order: 1,
				key: "chief_check",
				name: { en: "Checked By", am: "Checked By" },
				positionTypeKey: EPositionTypeKey.TEAM_LEADER,
				action: ERequestFormStepAction.STAMP_CHECKED,
				signatureSlot: ERequestFormSignatureSlot.CHECKED_BY,
			},
			{
				order: 2,
				key: "finance_budget",
				name: { en: "Finance Budget", am: "Finance Budget" },
				positionTypeKey: EPositionTypeKey.FINANCE,
				action: ERequestFormStepAction.FILL_BUDGET,
			},
			{
				order: 3,
				key: "cos_hr_approve",
				name: { en: "Approved By", am: "Approved By" },
				positionTypeKey: EPositionTypeKey.OFFICE_HEAD,
				action: ERequestFormStepAction.STAMP_APPROVED,
				signatureSlot: ERequestFormSignatureSlot.APPROVED_BY,
			},
			{
				order: 4,
				key: "finance_process",
				name: { en: "Process Payment", am: "Process Payment" },
				positionTypeKey: EPositionTypeKey.FINANCE_EXECUTIVE,
				action: ERequestFormStepAction.PROCESS_PAYMENT,
			},
		];
	}

	private async resolvePositionByTypeKeyForSeed(
		manager: EntityManager,
		unitId: string,
		positionTypeKey: EPositionTypeKey,
	): Promise<Position> {
		// Avoid TypeORM find()+select(id)+order(createdAt)+relation, which emits
		// DISTINCT ON and fails with: column distinctAlias.Position_created_at does not exist
		const position = await manager
			.getRepository(Position)
			.createQueryBuilder("position")
			.innerJoin("position.positionType", "positionType")
			.where("position.unitId = :unitId", { unitId })
			.andWhere("positionType.key = :positionTypeKey", { positionTypeKey })
			.orderBy("position.createdAt", "ASC")
			.getOne();

		if (!position) {
			throw new BadRequestException(
				`position_not_found_for_type_${positionTypeKey}`,
			);
		}

		return position;
	}

	private async assertPositionsInUnit(
		unitId: string,
		steps: WorkflowStepDefinitionDto[],
		manager?: EntityManager,
	): Promise<void> {
		const em = manager ?? this.definitionRepo.manager;
		for (const step of steps) {
			await this.assertPositionInUnit(em, unitId, step.positionId);
		}
	}

	private assertGlobalDefinition(definition: WorkflowDefinition): void {
		if (definition.recordId) {
			throw new BadRequestException("workflow_definition_not_found");
		}
	}

	private stepRelations() {
		return { steps: { position: { positionType: true } } } as const;
	}

	private activeSteps(
		definition: WorkflowDefinition,
	): WorkflowStepDefinition[] {
		return (definition.steps ?? []).filter((step) => step.isActive !== false);
	}

	private mapStepDto(
		step: WorkflowStepDefinitionDto,
	): Partial<WorkflowStepDefinition> {
		return {
			stepOrder: step.order,
			key: step.key,
			name: step.name,
			positionId: step.positionId,
			action: step.action,
			documentAccess: step.documentAccess ?? ERequestFormDocumentAccess.NONE,
			editableFields: step.editableFields ?? [],
			mergeKey: step.mergeKey?.trim() || step.key,
			signatureSlot:
				step.signatureSlot ?? signatureSlotForStepAction(step.action) ?? null,
			signConfig: this.normalizeSignConfig(step),
			writeConfig: this.normalizeWriteConfig(step),
			sendBackTargetStepKey: step.sendBackTargetStepKey ?? null,
			summaryTargetRequestTypeKey: step.summaryTargetRequestTypeKey ?? null,
		};
	}

	private assertEditableFieldsValid(steps: WorkflowStepDefinitionDto[]): void {
		for (const step of steps) {
			if (
				step.editableFields?.length &&
				step.documentAccess !== ERequestFormDocumentAccess.EDIT
			) {
				throw new BadRequestException(
					"editable_fields_require_edit_document_access",
				);
			}
		}
	}

	private assertHandoffStepsValid(steps: WorkflowStepDefinitionDto[]): void {
		const handoffs = steps.filter((step) =>
			isHandoffToSummaryStepAction(step.action),
		);
		if (handoffs.length > 1) {
			throw new BadRequestException("duplicate_handoff_to_summary_step");
		}
		if (handoffs.length === 1 && !handoffs[0].summaryTargetRequestTypeKey) {
			throw new BadRequestException("summary_target_request_type_required");
		}
		if (handoffs.length === 1) {
			const last = [...steps].sort((a, b) => a.order - b.order).at(-1);
			if (last?.key !== handoffs[0].key) {
				throw new BadRequestException("handoff_to_summary_must_be_last_step");
			}
		}
	}

	private normalizeSignConfig(
		step: WorkflowStepDefinitionDto,
	): TRequestFormSignConfig | null {
		if (step.action !== ERequestFormStepAction.SIGN) {
			return null;
		}
		const normalizedKey = step.key
			.trim()
			.replace(/[^a-zA-Z0-9_]+/g, "_")
			.replace(/^_+|_+$/g, "");
		return {
			placeholder:
				step.signConfig?.placeholder?.trim() ||
				`{{signedBy_${normalizedKey || "step"}}}`,
			components: step.signConfig?.components?.length
				? [...step.signConfig.components]
				: [ERequestFormSignComponent.NAME, ERequestFormSignComponent.SIGNATURE],
			alignment:
				step.signConfig?.alignment ?? ERequestFormSignAlignment.VERTICAL,
		};
	}

	private normalizeWriteConfig(
		step: WorkflowStepDefinitionDto,
	): TRequestFormWriteConfig | null {
		if (step.action !== ERequestFormStepAction.WRITE) return null;
		const normalizedKey = step.key
			.trim()
			.replace(/[^a-zA-Z0-9_]+/g, "_")
			.replace(/^_+|_+$/g, "");
		return {
			placeholder:
				step.writeConfig?.placeholder?.trim() ||
				`{{write_${normalizedKey || "step"}}}`,
			label: step.writeConfig?.label,
			required: step.writeConfig?.required ?? true,
		};
	}

	private assertSignStepsValid(steps: WorkflowStepDefinitionDto[]): void {
		const placeholders = new Set<string>();
		for (const step of steps) {
			if (step.action !== ERequestFormStepAction.SIGN) {
				if (step.signConfig) {
					throw new BadRequestException("sign_config_requires_sign_action");
				}
				if (step.action !== ERequestFormStepAction.WRITE) {
					if (step.writeConfig) {
						throw new BadRequestException("write_config_requires_write_action");
					}
					continue;
				}
				if (step.signatureSlot) {
					throw new BadRequestException(
						"write_action_cannot_use_signature_slot",
					);
				}
				const writeConfig = this.normalizeWriteConfig(step);
				if (!writeConfig)
					throw new BadRequestException("write_step_config_not_found");
				if (placeholders.has(writeConfig.placeholder)) {
					throw new BadRequestException("duplicate_workflow_placeholder");
				}
				placeholders.add(writeConfig.placeholder);
				continue;
			}
			if (step.signatureSlot) {
				throw new BadRequestException("sign_action_cannot_use_signature_slot");
			}
			if (step.writeConfig) {
				throw new BadRequestException("write_config_requires_write_action");
			}
			const config = this.normalizeSignConfig(step);
			if (!config?.components.length) {
				throw new BadRequestException("sign_components_required");
			}
			if (new Set(config.components).size !== config.components.length) {
				throw new BadRequestException("duplicate_sign_component");
			}
			if (placeholders.has(config.placeholder)) {
				throw new BadRequestException("duplicate_sign_placeholder");
			}
			placeholders.add(config.placeholder);
		}
	}

	private assertUniqueStepOrdersAndKeys(
		steps: WorkflowStepDefinitionDto[],
	): void {
		const orders = new Set<number>();
		const keys = new Set<string>();
		const mergeKeys = new Set<string>();
		for (const step of steps) {
			if (orders.has(step.order)) {
				throw new BadRequestException("duplicate_step_order");
			}
			if (keys.has(step.key)) {
				throw new BadRequestException("duplicate_step_key");
			}
			const mergeKey = step.mergeKey?.trim() || step.key;
			if (mergeKeys.has(mergeKey)) {
				throw new BadRequestException("duplicate_step_merge_key");
			}
			orders.add(step.order);
			keys.add(step.key);
			mergeKeys.add(mergeKey);
		}
	}
}
