import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { Record as RecordEntity } from "@/so/entities/record/record/record.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RequestFormDocumentWorkflow } from "@/so/entities/record/workflow/request-form-document-workflow.entity";
import { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import {
	ERequestFormDocumentAccess,
	ERequestFormDocumentWorkflowStatus,
} from "@/so/utils/enums/statuses/request-form.enum";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import { EOutgoingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { Injectable, Logger } from "@nestjs/common";
import { EntityManager, In } from "typeorm";

type TAccessGrant = {
	documentId: string;
	/** Null for retained view access of a position that already acted. */
	stepDefinitionId: string | null;
	positionId: string;
	access: ERequestFormDocumentAccess;
};

type TActiveStepAccess = {
	hasActiveStep: boolean;
	grants: TAccessGrant[];
};

/** Reconciles temporary, workflow-owned DMS shares for the active request-form steps. */
@Injectable()
export class RequestFormStepDocumentAccessService {
	private readonly logger = new Logger(
		RequestFormStepDocumentAccessService.name,
	);

	async sync(manager: EntityManager, recordId: string): Promise<void> {
		const { hasActiveStep, grants } = await this.resolveActiveGrants(
			manager,
			recordId,
		);
		const collaboratorRepo = manager.getRepository(DocumentCollaborator);

		// Only remove rows created by this workflow. Manually shared documents are
		// never changed, even where the same user also participates in a workflow.
		await collaboratorRepo.delete({ requestFormRecordId: recordId });
		await this.syncRequestFormDocumentLocks(
			manager,
			recordId,
			hasActiveStep,
			grants,
		);
		if (!grants.length) return;

		const members = await manager.getRepository(EmployeePosition).find({
			where: {
				positionId: In([...new Set(grants.map((grant) => grant.positionId))]),
				isCurrent: true,
				status: EEmployeePositionStatus.APPROVED,
			},
			relations: { employee: true },
		});
		const membersByPosition = new Map<string, EmployeePosition[]>();
		for (const member of members) {
			const group = membersByPosition.get(member.positionId) ?? [];
			group.push(member);
			membersByPosition.set(member.positionId, group);
		}

		const documentIds = [...new Set(grants.map((grant) => grant.documentId))];
		const existing = await collaboratorRepo.find({
			where: { documentId: In(documentIds) },
		});
		const existingByDocumentAndUser = new Map(
			existing.map((row) => [`${row.documentId}:${row.userId}`, row]),
		);
		const targetRoleByKey = new Map<string, EDocumentCollaboratorRole>();
		const positionByKey = new Map<string, string>();
		const stepDefinitionByKey = new Map<string, string>();
		const rows: DocumentCollaborator[] = [];

		for (const grant of grants) {
			for (const member of membersByPosition.get(grant.positionId) ?? []) {
				const userId = member.employee?.userId;
				if (!userId) continue;
				const key = `${grant.documentId}:${userId}`;
				const targetRole =
					grant.access === ERequestFormDocumentAccess.EDIT
						? EDocumentCollaboratorRole.EDITOR
						: EDocumentCollaboratorRole.VIEWER;

				const existingRole = targetRoleByKey.get(key);
				if (!existingRole || targetRole === EDocumentCollaboratorRole.EDITOR) {
					targetRoleByKey.set(key, targetRole);
					positionByKey.set(key, member.id!);
					stepDefinitionByKey.set(key, grant.stepDefinitionId!);
				}
			}
		}

		for (const [key, targetRole] of targetRoleByKey.entries()) {
			const [documentId, userId] = key.split(":");
			const existingRow = existingByDocumentAndUser.get(key);

			if (existingRow) {
				if (
					!existingRow.isActive ||
					(targetRole === EDocumentCollaboratorRole.EDITOR &&
						existingRow.role !== EDocumentCollaboratorRole.EDITOR &&
						existingRow.role !== EDocumentCollaboratorRole.OWNER)
				) {
					await collaboratorRepo.update(
						{ id: existingRow.id },
						{
							role:
								existingRow.role === EDocumentCollaboratorRole.OWNER
									? EDocumentCollaboratorRole.OWNER
									: targetRole,
							isActive: true,
						},
					);
				}
				continue;
			}

			rows.push(
				collaboratorRepo.create({
					documentId,
					userId,
					employeePositionId: positionByKey.get(key),
					role: targetRole,
					canDownload: true,
					isActive: true,
					requestFormRecordId: recordId,
					requestFormStepDefinitionId: stepDefinitionByKey.get(key),
				}),
			);
		}
		if (rows.length) await collaboratorRepo.save(rows);
	}

	private async syncRequestFormDocumentLocks(
		manager: EntityManager,
		recordId: string,
		hasActiveStep: boolean,
		grants: TAccessGrant[],
	): Promise<void> {
		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: { documentId: true },
		});
		const documentIds = [...new Set(links.map((link) => link.documentId))];
		if (!documentIds.length) return;

		const documentRepo = manager.getRepository(Document);

		if (!hasActiveStep) {
			const record = await manager.getRepository(RecordEntity).findOne({
				where: { id: recordId },
				select: { id: true, statusKey: true },
			});
			const backWithInitiator =
				record?.statusKey === RecordStatusLabel[ERecordStatus.ADJUSTMENT] ||
				record?.statusKey === RecordStatusLabel[ERecordStatus.RETURNED] ||
				record?.statusKey === RecordStatusLabel[ERecordStatus.REJECTED];
			if (!backWithInitiator) {
				await documentRepo.update(
					{ id: In(documentIds) },
					{ isLockedForRequestForm: true, requestFormLockedAt: new Date() },
				);
			}
			return;
		}

		await documentRepo.update(
			{ id: In(documentIds) },
			{
				isLockedForRequestForm: true,
				requestFormLockedAt: new Date(),
			},
		);

		const editableDocumentIds = [
			...new Set(
				grants
					.filter((grant) => grant.access === ERequestFormDocumentAccess.EDIT)
					.map((grant) => grant.documentId),
			),
		];
		if (editableDocumentIds.length) {
			await documentRepo.update(
				{ id: In(editableDocumentIds) },
				{ isLockedForRequestForm: false, requestFormLockedAt: null },
			);
		}
	}

	private async resolveActiveGrants(
		manager: EntityManager,
		recordId: string,
	): Promise<TActiveStepAccess> {
		const branches = await manager
			.getRepository(RequestFormDocumentWorkflow)
			.find({
				where: {
					recordId,
					status: In([
						ERequestFormDocumentWorkflowStatus.ACTIVE,
						ERequestFormDocumentWorkflowStatus.WAITING,
					]),
				},
				relations: { currentStepDefinition: true },
			});

		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: { documentId: true },
		});
		const linkedDocumentIds = [
			...new Set(links.map((link) => link.documentId).filter(Boolean)),
		];

		const grants: TAccessGrant[] = [];
		let hasActiveStep = false;

		if (branches.length) {
			hasActiveStep = branches.some(
				(branch) => branch.status === ERequestFormDocumentWorkflowStatus.ACTIVE,
			);
			for (const branch of branches) {
				for (const docId of linkedDocumentIds) {
					const stepGrants = this.toGrant(
						docId,
						branch.currentStepDefinition,
						branch.currentPositionId,
					);
					grants.push(
						...(branch.status === ERequestFormDocumentWorkflowStatus.ACTIVE
							? stepGrants
							: stepGrants.map((grant) => ({
									...grant,
									access: ERequestFormDocumentAccess.VIEW,
								}))),
					);
				}
			}
		}

		const instance = await manager.getRepository(OutgoingInstance).findOne({
			where: {
				recordId,
				status: EOutgoingWorkflowStatus.ACTIVE,
				isCurrent: true,
			},
		});
		this.logger.debug(
			`[sync] recordId=${recordId} instance=${instance?.id ?? "null"} currentStepDefinitionId=${instance?.currentStepDefinitionId ?? "null"} currentStepId=${instance?.currentStepId ?? "null"}`,
		);
		if (instance?.currentStepDefinitionId) {
			// Load the step definition by id directly to avoid returning a stale
			// relation from TypeORM's identity map when currentStepDefinitionId was
			// just updated in the same transaction (e.g. after goToNextDefinedStep).
			const stepDef = await manager
				.getRepository(WorkflowStepDefinition)
				.findOne({ where: { id: instance.currentStepDefinitionId } });
			this.logger.debug(
				`[sync] stepDef=${stepDef?.id ?? "null"} documentAccess=${stepDef?.documentAccess ?? "null"} positionId=${stepDef?.positionId ?? "null"}`,
			);
			if (stepDef) {
				hasActiveStep = true;
				grants.push(
					...linkedDocumentIds.flatMap((documentId) =>
						this.toGrant(documentId, stepDef, instance.currentStepId),
					),
				);
			}
		}
		this.logger.debug(
			`[sync] linkedDocumentIds=${JSON.stringify(linkedDocumentIds)} grants=${JSON.stringify(grants.map((g) => ({ positionId: g.positionId, access: g.access })))}`,
		);

		const acted: Array<{ position_id: string; step_id: string | null }> =
			await manager.query(
				`SELECT DISTINCT history.position_id,
				        instance.current_step_definition_id AS step_id
				 FROM record.outgoing_history history
				 LEFT JOIN record.outgoing_instance instance
				   ON instance.id = history.outgoing_instance_id
				 WHERE history.record_id = $1 AND history.position_id IS NOT NULL`,
				[recordId],
			);
		for (const row of acted) {
			for (const documentId of linkedDocumentIds) {
				grants.push({
					documentId,
					stepDefinitionId: row.step_id ?? null,
					positionId: row.position_id,
					access: ERequestFormDocumentAccess.VIEW,
				});
			}
		}

		return { hasActiveStep, grants: this.dedupeGrants(grants) };
	}

	/** One grant per document/position; EDIT beats VIEW. */
	private dedupeGrants(grants: TAccessGrant[]): TAccessGrant[] {
		const byKey = new Map<string, TAccessGrant>();
		for (const grant of grants) {
			const key = `${grant.documentId}:${grant.positionId}`;
			const existing = byKey.get(key);
			if (
				!existing ||
				(existing.access !== ERequestFormDocumentAccess.EDIT &&
					grant.access === ERequestFormDocumentAccess.EDIT)
			) {
				byKey.set(key, grant);
			}
		}
		return [...byKey.values()];
	}

	private toGrant(
		documentId: string,
		step?: WorkflowStepDefinition | null,
		overridePositionId?: string | null,
	): TAccessGrant[] {
		if (!step || step.documentAccess === ERequestFormDocumentAccess.NONE) {
			return [];
		}
		const positionId = overridePositionId || step.positionId;
		if (!positionId) return [];
		return [
			{
				documentId,
				stepDefinitionId: step.id,
				positionId,
				access: step.documentAccess,
			},
		];
	}
}
