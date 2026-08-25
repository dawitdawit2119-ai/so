import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { EmployeeStamp } from "@/so/entities/iam/record-element/employee-stamp.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { Record as RecordEntity } from "@/so/entities/record/record/record.entity";
import { FormActionSignature } from "@/so/entities/record/workflow/form-action-signature.entity";
import { FormSignatureStamp } from "@/so/entities/record/workflow/form-signature-stamp.entity";
import { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import {
	ERequestFormBundleMode,
	ERequestFormSignAlignment,
	ERequestFormSignComponent,
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
} from "@/so/utils/enums/statuses/request-form.enum";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { filterLinksForWorkflowStamping } from "src/utils/request-form-stamp-target.util";
import { resolveEffectiveBundleMode } from "src/utils/request-form-workflow-mode.util";
import { DataSource, EntityManager } from "typeorm";
import { DocxFormMergeService } from "./docx-form-merge.service";

type TStampActorAssets = {
	employeePositionId: string;
	signatureId: string;
	stampId: string | null;
	name: LocaleValidationDto | null;
	signatureFileInfo: MinioFileOptions;
	teeterFileInfo: MinioFileOptions | null;
	hasTeeter: boolean;
};

export type TFormOverlayPayload = {
	recordId: string;
	documents: Array<{
		documentId: string;
		documentVersionId: string | null;
		role: string;
		requestFormType?: string | null;
		isPrimary: boolean;
		formFields: RecordDmsLink["formFields"];
		stamps: Array<{
			slot: ERequestFormSignatureSlot;
			name?: LocaleValidationDto | null;
			signatureFileInfo: MinioFileOptions;
			teeterFileInfo?: MinioFileOptions | null;
			hasTeeter: boolean;
			stampedAt?: Date;
		}>;
		actionSignatures: Array<{
			stepKey: string;
			placeholder: string;
			components: ERequestFormSignComponent[];
			alignment: string;
			name?: LocaleValidationDto | null;
			signatureFileInfo?: MinioFileOptions | null;
			teeterFileInfo?: MinioFileOptions | null;
			stampedAt?: Date;
		}>;
		placeholders: { [key: string]: string | undefined };
	}>;
};

@Injectable()
export class FormSignatureStampService {
	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		private readonly docxFormMergeService: DocxFormMergeService,
	) {}

	/**
	 * On workflow forward / submit:
	 * - PREPARED_BY: signature + teeter from each DMS document's original preparer
	 * - CHECKED_BY / APPROVED_BY: signature + teeter from the workflow actor
	 * - if actor/owner has a teeter → signature + teeter; else → name + signature
	 */
	async stampOnForward(
		manager: EntityManager,
		payload: {
			recordId: string;
			slot: ERequestFormSignatureSlot;
			user: TCurrentUser;
			outgoingInstanceId?: string;
			workflowStepDefinitionId?: string;
			documentId?: string;
			documentVersionId?: string;
			submissionMode?: WorkflowDefinition["submissionMode"] | null;
			bundleMode?: ERequestFormBundleMode | null;
		},
	): Promise<{
		stamps: FormSignatureStamp[];
		signatureId: string;
		stampId: string | null;
	}> {
		const stampRepo = manager.getRepository(FormSignatureStamp);
		const useDocumentOwner =
			payload.slot === ERequestFormSignatureSlot.PREPARED_BY;

		const actorAssets = useDocumentOwner
			? null
			: await this.resolveWorkflowActorAssets(manager, payload.user);

		const stampable = await this.resolveLinkedDocuments(
			manager,
			payload.recordId,
			payload.submissionMode,
			payload.bundleMode,
		);
		const documentIds = payload.documentId
			? stampable.filter((doc) => doc.documentId === payload.documentId)
			: stampable;

		if (payload.documentId && !documentIds.length) {
			throw new BadRequestException("document_not_allowed_for_workflow_stamp");
		}
		if (!documentIds.length) {
			throw new BadRequestException("no_dms_documents_linked_for_stamp");
		}

		const saved: FormSignatureStamp[] = [];
		let firstAssets: TStampActorAssets | null = actorAssets;

		for (const doc of documentIds) {
			const assets = useDocumentOwner
				? await this.resolveDocumentOwnerAssets(manager, doc.documentId)
				: actorAssets;

			if (!assets) {
				throw new BadRequestException("employee_signature_not_found");
			}
			if (!firstAssets) {
				firstAssets = assets;
			}

			await stampRepo.delete({
				recordId: payload.recordId,
				documentId: doc.documentId,
				slot: payload.slot,
			});

			const stamp = stampRepo.create({
				recordId: payload.recordId,
				documentId: doc.documentId,
				documentVersionId: doc.documentVersionId,
				slot: payload.slot,
				name: assets.name,
				signatureFileInfo: assets.signatureFileInfo,
				teeterFileInfo: assets.teeterFileInfo,
				hasTeeter: assets.hasTeeter,
				employeePositionId: assets.employeePositionId,
				outgoingInstanceId: payload.outgoingInstanceId ?? null,
				workflowStepDefinitionId: payload.workflowStepDefinitionId ?? null,
			});
			saved.push(await stampRepo.save(stamp));
		}

		await this.docxFormMergeService.mergeStampsIntoLinkedDocuments(manager, {
			recordId: payload.recordId,
			stamps: saved,
		});

		return {
			stamps: saved,
			signatureId: firstAssets.signatureId,
			stampId: firstAssets.stampId,
		};
	}

	async signConfiguredStep(
		manager: EntityManager,
		payload: {
			recordId: string;
			workflowStepDefinitionId: string;
			user: TCurrentUser;
			outgoingInstanceId?: string;
			submissionMode?: WorkflowDefinition["submissionMode"] | null;
			bundleMode?: ERequestFormBundleMode | null;
			documentId?: string;
		},
	): Promise<FormActionSignature[]> {
		const step = await manager.getRepository(WorkflowStepDefinition).findOne({
			where: { id: payload.workflowStepDefinitionId },
		});
		if (
			!step ||
			step.action !== ERequestFormStepAction.SIGN ||
			!step.signConfig
		) {
			throw new BadRequestException("sign_step_config_not_found");
		}

		const components = step.signConfig.components;
		const employeePositionId = payload.user.employee.position.isDelegate
			? payload.user.employee.position.delegatorId
			: payload.user.employee.position.employeePositionId;

		const includeName = components.includes(ERequestFormSignComponent.NAME);
		const includeSignature = components.includes(
			ERequestFormSignComponent.SIGNATURE,
		);
		const includeTeeter = components.includes(ERequestFormSignComponent.TEETER);

		const name = includeName
			? (payload.user.employee.name ?? payload.user.name)
			: null;
		if (includeName && !name?.en && !name?.am) {
			throw new BadRequestException("signer_name_not_found");
		}

		const signature = includeSignature
			? await manager.getRepository(EmployeeSignature).findOne({
					where: {
						employeeId: payload.user.employee.id,
						isCurrent: true,
						uploadedSuccessfully: true,
					},
				})
			: null;
		if (includeSignature && !signature?.fileInfo) {
			throw new BadRequestException("employee_signature_not_found");
		}

		const teeter = includeTeeter
			? await manager.getRepository(EmployeeStamp).findOne({
					where: {
						employeePositionId,
						isCurrent: true,
						uploadedSuccessfully: true,
					},
				})
			: null;
		if (includeTeeter && !teeter?.fileInfo) {
			throw new BadRequestException("employee_stamp_not_found");
		}

		const documents = await this.resolveLinkedDocuments(
			manager,
			payload.recordId,
			payload.submissionMode,
			payload.bundleMode,
		);
		const targetDocuments = payload.documentId
			? documents.filter(
					(document) => document.documentId === payload.documentId,
				)
			: documents;
		if (!targetDocuments.length) {
			throw new BadRequestException("no_dms_documents_linked_for_stamp");
		}

		const repo = manager.getRepository(FormActionSignature);
		const saved: FormActionSignature[] = [];
		for (const document of targetDocuments) {
			await repo.delete({
				recordId: payload.recordId,
				documentId: document.documentId,
				stepKey: step.key,
			});
			const actionSignature = repo.create({
				recordId: payload.recordId,
				documentId: document.documentId,
				documentVersionId: document.documentVersionId,
				workflowStepDefinitionId: step.id,
				stepKey: step.key,
				placeholder: step.signConfig.placeholder,
				components: [...components],
				alignment: step.signConfig.alignment,
				name,
				signatureFileInfo: signature?.fileInfo ?? null,
				teeterFileInfo: teeter?.fileInfo ?? null,
				employeePositionId,
				outgoingInstanceId: payload.outgoingInstanceId ?? null,
			});
			saved.push(await repo.save(actionSignature));
		}

		for (const document of targetDocuments) {
			await this.docxFormMergeService.mergeRequestFormDocument(manager, {
				recordId: payload.recordId,
				documentId: document.documentId,
			});
		}

		return saved;
	}

	async writeConfiguredStep(
		manager: EntityManager,
		payload: {
			recordId: string;
			workflowStepDefinitionId: string;
			documentId: string;
			value?: string;
			outgoingInstanceId?: string;
		},
	): Promise<void> {
		const step = await manager.getRepository(WorkflowStepDefinition).findOne({
			where: { id: payload.workflowStepDefinitionId },
		});
		if (
			!step ||
			step.action !== ERequestFormStepAction.WRITE ||
			!step.writeConfig
		) {
			throw new BadRequestException("write_step_config_not_found");
		}
		const value = payload.value ?? "";
		if (step.writeConfig.required && !value.trim()) {
			throw new BadRequestException(
				`write_value_required:${payload.documentId}`,
			);
		}
		if (!value && !step.writeConfig.required) return;

		const link = await manager.getRepository(RecordDmsLink).findOne({
			where: { recordId: payload.recordId, documentId: payload.documentId },
		});
		if (!link) throw new BadRequestException("write_document_not_linked");

		const repo = manager.getRepository(FormActionSignature);
		await repo.delete({
			recordId: payload.recordId,
			documentId: payload.documentId,
			stepKey: step.key,
		});
		await repo.save(
			repo.create({
				recordId: payload.recordId,
				documentId: payload.documentId,
				documentVersionId: link.documentVersionId,
				workflowStepDefinitionId: step.id,
				stepKey: step.key,
				placeholder: step.writeConfig.placeholder,
				textValue: value,
				components: [],
				alignment: ERequestFormSignAlignment.VERTICAL,
				outgoingInstanceId: payload.outgoingInstanceId ?? null,
			}),
		);
		await this.docxFormMergeService.mergeRequestFormDocument(manager, {
			recordId: payload.recordId,
			documentId: payload.documentId,
		});
	}

	/**
	 * Applies a record-level WRITE step only to documents participating in that
	 * record's workflow scope. Values for unrelated documents are ignored.
	 */
	async writeConfiguredStepForWorkflowScope(
		manager: EntityManager,
		payload: {
			recordId: string;
			workflowStepDefinitionId: string;
			writeValues?: Array<{ documentId: string; value: string }>;
			outgoingInstanceId?: string;
		},
	): Promise<void> {
		const documents = await this.resolveLinkedDocuments(
			manager,
			payload.recordId,
		);
		for (const document of documents) {
			await this.writeConfiguredStep(manager, {
				recordId: payload.recordId,
				workflowStepDefinitionId: payload.workflowStepDefinitionId,
				documentId: document.documentId,
				value: payload.writeValues?.find(
					(value) => value.documentId === document.documentId,
				)?.value,
				outgoingInstanceId: payload.outgoingInstanceId,
			});
		}
	}

	private async resolveWorkflowActorAssets(
		manager: EntityManager,
		user: TCurrentUser,
	): Promise<TStampActorAssets> {
		const employeePositionId = user.employee.position.isDelegate
			? user.employee.position.delegatorId
			: user.employee.position.employeePositionId;

		const signature = await manager.getRepository(EmployeeSignature).findOne({
			where: {
				employeeId: user.employee.id,
				isCurrent: true,
				uploadedSuccessfully: true,
			},
		});

		if (!signature?.fileInfo) {
			throw new BadRequestException("employee_signature_not_found");
		}

		const teeter = await manager.getRepository(EmployeeStamp).findOne({
			where: {
				employeePositionId,
				isCurrent: true,
				uploadedSuccessfully: true,
			},
		});

		const hasTeeter = !!teeter?.fileInfo;
		return {
			employeePositionId,
			signatureId: signature.id,
			stampId: hasTeeter ? teeter.id : null,
			name: hasTeeter ? null : (user.employee.name ?? user.name),
			signatureFileInfo: signature.fileInfo,
			teeterFileInfo: hasTeeter ? teeter.fileInfo : null,
			hasTeeter,
		};
	}

	/**
	 * Position ids of DMS document owners (for letter-bundle contributor notify).
	 * Same ownership order as Prepared By: OWNER collaborator → initiator → userId.
	 * Does not require a signature — used for notifications only.
	 */
	async resolveOwnerPositionIdsForDocuments(
		manager: EntityManager,
		documentIds: string[],
	): Promise<string[]> {
		const uniqueDocIds = [...new Set(documentIds.filter(Boolean))];
		const positionIds: string[] = [];

		for (const documentId of uniqueDocIds) {
			const positionId = await this.resolveDocumentOwnerPositionId(
				manager,
				documentId,
			);
			if (positionId && !positionIds.includes(positionId)) {
				positionIds.push(positionId);
			}
		}

		return positionIds;
	}

	private async resolveDocumentOwnerPositionId(
		manager: EntityManager,
		documentId: string,
	): Promise<string | null> {
		const document = await manager.getRepository(Document).findOne({
			where: { id: documentId },
			select: { id: true, userId: true, initiatorId: true },
		});
		if (!document) {
			return null;
		}

		const ownerCollaborator = await manager
			.getRepository(DocumentCollaborator)
			.findOne({
				where: {
					documentId,
					role: EDocumentCollaboratorRole.OWNER,
					isActive: true,
				},
				order: { createdAt: "ASC" },
				relations: { employeePosition: true },
			});

		if (ownerCollaborator?.employeePosition?.positionId) {
			return ownerCollaborator.employeePosition.positionId;
		}

		if (ownerCollaborator?.userId) {
			return this.resolvePositionIdFromUserId(
				manager,
				ownerCollaborator.userId,
			);
		}

		if (document.initiatorId) {
			const initiator = await manager.getRepository(EmployeePosition).findOne({
				where: { id: document.initiatorId },
				select: { id: true, positionId: true },
			});
			if (initiator?.positionId) {
				return initiator.positionId;
			}
		}

		if (document.userId) {
			return this.resolvePositionIdFromUserId(manager, document.userId);
		}

		return null;
	}

	private async resolvePositionIdFromUserId(
		manager: EntityManager,
		userId: string,
	): Promise<string | null> {
		const employee = await manager.getRepository(Employee).findOne({
			where: { userId, isCurrent: true },
			select: { id: true },
		});
		if (!employee?.id) {
			return null;
		}

		const employeePosition = await manager
			.getRepository(EmployeePosition)
			.findOne({
				where: {
					employeeId: employee.id,
					isCurrent: true,
					status: EEmployeePositionStatus.APPROVED,
					isDelegate: false,
				},
				order: { createdAt: "ASC" },
				select: { id: true, positionId: true },
			});
		if (employeePosition?.positionId) {
			return employeePosition.positionId;
		}

		const anyPosition = await manager.getRepository(EmployeePosition).findOne({
			where: {
				employeeId: employee.id,
				isCurrent: true,
				status: EEmployeePositionStatus.APPROVED,
			},
			order: { createdAt: "ASC" },
			select: { id: true, positionId: true },
		});
		return anyPosition?.positionId ?? null;
	}

	/**
	 * Prepared By must come from the DMS document's original preparer, not the memo
	 * submitter. Prefer the OWNER collaborator (survives copy/share), then
	 * document.initiatorId, then document.userId.
	 */
	private async resolveDocumentOwnerAssets(
		manager: EntityManager,
		documentId: string,
	): Promise<TStampActorAssets> {
		const document = await manager.getRepository(Document).findOne({
			where: { id: documentId },
			select: {
				id: true,
				name: true,
				userId: true,
				initiatorId: true,
			},
		});

		if (!document) {
			throw new BadRequestException("document_owner_not_found");
		}

		const docLabel = this.formatDocumentLabel(document.name, documentId);

		const ownerCollaborator = await manager
			.getRepository(DocumentCollaborator)
			.findOne({
				where: {
					documentId,
					role: EDocumentCollaboratorRole.OWNER,
					isActive: true,
				},
				order: { createdAt: "ASC" },
				relations: {
					employeePosition: { employee: true },
				},
			});

		if (ownerCollaborator?.employeePosition?.employeeId) {
			const position = ownerCollaborator.employeePosition;
			return this.buildStampAssetsFromEmployee(
				manager,
				docLabel,
				position.employeeId,
				position.isDelegate
					? (position.delegatorId ?? position.id)
					: position.id,
				position.employee?.name ?? null,
			);
		}

		if (ownerCollaborator?.userId) {
			return this.buildStampAssetsFromUserId(
				manager,
				docLabel,
				ownerCollaborator.userId,
			);
		}

		if (document.initiatorId) {
			const initiator = await manager.getRepository(EmployeePosition).findOne({
				where: { id: document.initiatorId },
				relations: { employee: true },
			});
			if (initiator?.employeeId) {
				return this.buildStampAssetsFromEmployee(
					manager,
					docLabel,
					initiator.employeeId,
					initiator.isDelegate
						? (initiator.delegatorId ?? initiator.id)
						: initiator.id,
					initiator.employee?.name ?? null,
				);
			}
		}

		if (document.userId) {
			return this.buildStampAssetsFromUserId(
				manager,
				docLabel,
				document.userId,
			);
		}

		throw new BadRequestException(
			`Could not find the original preparer of "${docLabel}". Ensure the form has a valid document owner in DMS, then try again.`,
		);
	}

	private async buildStampAssetsFromUserId(
		manager: EntityManager,
		docLabel: string,
		userId: string,
	): Promise<TStampActorAssets> {
		const employee = await manager.getRepository(Employee).findOne({
			where: {
				userId,
				isCurrent: true,
			},
		});
		if (!employee?.id) {
			throw new BadRequestException(
				`The original preparer of "${docLabel}" has no employee profile. Ask an administrator to fix their account, then try again.`,
			);
		}

		const employeePositionId = await this.resolveEmployeePositionIdForStamp(
			manager,
			employee.id,
		);
		if (!employeePositionId) {
			throw new BadRequestException(
				`Could not find the original preparer of "${docLabel}". Ensure the form has a valid document owner in DMS, then try again.`,
			);
		}

		return this.buildStampAssetsFromEmployee(
			manager,
			docLabel,
			employee.id,
			employeePositionId,
			employee.name ?? null,
		);
	}

	private async resolveEmployeePositionIdForStamp(
		manager: EntityManager,
		employeeId: string,
	): Promise<string | null> {
		const position = await manager.getRepository(EmployeePosition).findOne({
			where: {
				employeeId,
				isCurrent: true,
				status: EEmployeePositionStatus.APPROVED,
				isDelegate: false,
			},
			order: { createdAt: "ASC" },
		});
		if (position?.id) {
			return position.id;
		}

		const anyPosition = await manager.getRepository(EmployeePosition).findOne({
			where: {
				employeeId,
				isCurrent: true,
				status: EEmployeePositionStatus.APPROVED,
			},
			order: { createdAt: "ASC" },
		});
		if (!anyPosition?.id) {
			return null;
		}
		return anyPosition.isDelegate
			? (anyPosition.delegatorId ?? anyPosition.id)
			: anyPosition.id;
	}

	private async buildStampAssetsFromEmployee(
		manager: EntityManager,
		docLabel: string,
		employeeId: string,
		employeePositionId: string,
		employeeName: LocaleValidationDto | null,
	): Promise<TStampActorAssets> {
		const signature = await manager.getRepository(EmployeeSignature).findOne({
			where: {
				employeeId,
				isCurrent: true,
				uploadedSuccessfully: true,
			},
		});

		if (!signature?.fileInfo) {
			throw new BadRequestException(
				`The original preparer of "${docLabel}" does not have a signature set up. Ask them to upload a signature, then submit again.`,
			);
		}

		const teeter = await manager.getRepository(EmployeeStamp).findOne({
			where: {
				employeePositionId,
				isCurrent: true,
				uploadedSuccessfully: true,
			},
		});

		const hasTeeter = !!teeter?.fileInfo;
		return {
			employeePositionId,
			signatureId: signature.id,
			stampId: hasTeeter ? teeter.id : null,
			name: hasTeeter ? null : employeeName,
			signatureFileInfo: signature.fileInfo,
			teeterFileInfo: hasTeeter ? teeter.fileInfo : null,
			hasTeeter,
		};
	}

	private formatDocumentLabel(
		name: LocaleValidationDto | null | undefined,
		documentId: string,
	): string {
		const label = name?.en || name?.am;
		return label?.trim() || documentId;
	}

	async mergeBudgetFields(
		manager: EntityManager,
		payload: {
			recordId: string;
			documentId: string;
			formFields: {
				budgetCode?: string;
				budgetAvailabilityCheckedBy?: string;
			};
		},
	): Promise<void> {
		await this.docxFormMergeService.mergeBudgetFieldsIntoDocument(
			manager,
			payload,
		);
	}

	/**
	 * Fill budget fields and stamp the current budget filler at the
	 * budget-availability placeholder without changing workflow signature slots.
	 */
	async mergeBudgetFieldsForCurrentUser(
		manager: EntityManager,
		payload: {
			recordId: string;
			documentId: string;
			budgetCode: string;
			user: TCurrentUser;
		},
	): Promise<NonNullable<RecordDmsLink["formFields"]>> {
		const actorAssets = await this.resolveWorkflowActorAssets(
			manager,
			payload.user,
		);
		const actorName = payload.user.employee.name ?? payload.user.name;
		const checkedBy = actorName?.en ?? actorName?.am ?? "";
		if (!checkedBy) {
			throw new BadRequestException("budget_filler_name_not_found");
		}

		const linkRepo = manager.getRepository(RecordDmsLink);
		const link = await linkRepo.findOne({
			where: { recordId: payload.recordId, documentId: payload.documentId },
		});
		if (!link) {
			throw new BadRequestException("no_stamp_target_document_linked");
		}

		const formFields: NonNullable<RecordDmsLink["formFields"]> = {
			...(link.formFields ?? {}),
			budgetCode: payload.budgetCode,
			budgetAvailabilityCheckedBy: checkedBy,
			budgetAvailabilityCheckedBySignatureFileInfo:
				actorAssets.signatureFileInfo,
		};

		await safeSave(linkRepo, { id: link.id }, { formFields });
		await this.docxFormMergeService.mergeBudgetFieldsIntoDocument(manager, {
			recordId: payload.recordId,
			documentId: payload.documentId,
			formFields,
		});

		return formFields;
	}

	async syncRecordAttachmentsFromDmsLinks(
		manager: EntityManager,
		recordId: string,
		links: Array<{ documentId: string; documentVersionId?: string | null }>,
	): Promise<void> {
		await this.docxFormMergeService.syncRecordAttachmentsFromDmsLinks(
			manager,
			recordId,
			links,
		);
	}

	async buildOverlayForUnit(
		recordId: string,
		unitId: string,
	): Promise<TFormOverlayPayload> {
		const record = await this.dataSource.getRepository(RecordEntity).findOne({
			where: { id: recordId, unitId },
			select: { id: true },
		});
		if (!record) {
			throw new BadRequestException("record_not_found");
		}
		return this.buildOverlayPayload(recordId);
	}

	async buildOverlayPayload(recordId: string): Promise<TFormOverlayPayload> {
		const [links, stamps, actionSignatures] = await Promise.all([
			this.dataSource.getRepository(RecordDmsLink).find({
				where: { recordId },
				order: { isPrimary: "DESC" },
			}),
			this.dataSource.getRepository(FormSignatureStamp).find({
				where: { recordId },
				order: { createdAt: "ASC" },
			}),
			this.dataSource.getRepository(FormActionSignature).find({
				where: { recordId },
				order: { createdAt: "ASC" },
			}),
		]);

		const stampsByDoc = new Map<string, FormSignatureStamp[]>();
		for (const stamp of stamps) {
			const list = stampsByDoc.get(stamp.documentId) ?? [];
			list.push(stamp);
			stampsByDoc.set(stamp.documentId, list);
		}

		const actionSignaturesByDoc = new Map<string, FormActionSignature[]>();
		for (const signature of actionSignatures) {
			const list = actionSignaturesByDoc.get(signature.documentId) ?? [];
			list.push(signature);
			actionSignaturesByDoc.set(signature.documentId, list);
		}

		return {
			recordId,
			documents: links.map((link) => {
				const docStamps = stampsByDoc.get(link.documentId) ?? [];
				const docActionSignatures =
					actionSignaturesByDoc.get(link.documentId) ?? [];
				const bySlot = new Map(docStamps.map((s) => [s.slot, s] as const));

				const prepared = bySlot.get(ERequestFormSignatureSlot.PREPARED_BY);
				const checked = bySlot.get(ERequestFormSignatureSlot.CHECKED_BY);
				const approved = bySlot.get(ERequestFormSignatureSlot.APPROVED_BY);

				const placeholders: Record<string, string | undefined> = {
					"Prepared By": this.formatName(prepared?.name),
					"Checked By": this.formatName(checked?.name),
					"Approved By": this.formatName(approved?.name),
					preparedBy: this.formatName(prepared?.name),
					checkedBy: this.formatName(checked?.name),
					approvedBy: this.formatName(approved?.name),
					preparedByName: this.formatName(prepared?.name),
					checkedByName: this.formatName(checked?.name),
					approvedByName: this.formatName(approved?.name),
					budgetCode: link.formFields?.budgetCode,
					budgetAvailabilityCheckedBy:
						link.formFields?.budgetAvailabilityCheckedBy,
				};
				for (const signature of docActionSignatures) {
					const token = signature.placeholder
						.replace(/^\{\{|\}\}$/g, "")
						.trim();
					const displayName = this.formatName(signature.name);
					if (token) {
						placeholders[token] = displayName;
						placeholders[signature.placeholder] = displayName;
					}
				}

				return {
					documentId: link.documentId,
					documentVersionId: link.documentVersionId ?? null,
					role: link.role,
					requestFormType: link.requestFormType ?? null,
					isPrimary: link.isPrimary,
					formFields: link.formFields ?? null,
					stamps: docStamps.map((s) => ({
						slot: s.slot,
						name: s.name,
						signatureFileInfo: s.signatureFileInfo,
						teeterFileInfo: s.teeterFileInfo,
						hasTeeter: s.hasTeeter,
						stampedAt: s.createdAt,
					})),
					actionSignatures: docActionSignatures.map((signature) => ({
						stepKey: signature.stepKey,
						placeholder: signature.placeholder,
						components: signature.components,
						alignment: signature.alignment,
						name: signature.name,
						signatureFileInfo: signature.signatureFileInfo,
						teeterFileInfo: signature.teeterFileInfo,
						stampedAt: signature.createdAt,
					})),
					placeholders,
				};
			}),
		};
	}

	private formatName(name?: LocaleValidationDto | null): string | undefined {
		if (!name) return undefined;
		return name.en || name.am || undefined;
	}

	private async resolveLinkedDocuments(
		manager: EntityManager,
		recordId: string,
		submissionModeOverride?: WorkflowDefinition["submissionMode"] | null,
		bundleModeOverride?: ERequestFormBundleMode | null,
	): Promise<Array<{ documentId: string; documentVersionId: string | null }>> {
		const record = await manager.getRepository(RecordEntity).findOne({
			where: { id: recordId },
			select: {
				id: true,
				workflowDefinitionId: true,
				recordTypeKey: true,
				workflowKind: true,
			},
		});
		if (!record) {
			throw new BadRequestException("record_not_found");
		}

		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			order: { isPrimary: "DESC" },
		});

		let submissionMode = submissionModeOverride ?? undefined;
		let definitionBundleMode = bundleModeOverride ?? undefined;
		if (
			(submissionMode === undefined || definitionBundleMode === undefined) &&
			record.workflowDefinitionId
		) {
			const definition = await manager
				.getRepository(WorkflowDefinition)
				.findOne({
					where: { id: record.workflowDefinitionId },
					select: { id: true, submissionMode: true, bundleMode: true },
				});
			submissionMode = submissionMode ?? definition?.submissionMode;
			definitionBundleMode = definitionBundleMode ?? definition?.bundleMode;
		}

		const bundleMode = resolveEffectiveBundleMode({
			recordTypeKey: record.recordTypeKey,
			bundleMode: definitionBundleMode,
			workflowKind: record.workflowKind,
		});

		return filterLinksForWorkflowStamping(
			links,
			submissionMode,
			bundleMode,
		).map((link) => ({
			documentId: link.documentId,
			documentVersionId: link.documentVersionId ?? null,
		}));
	}
}
