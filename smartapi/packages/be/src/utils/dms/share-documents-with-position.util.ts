import { Logger } from "@nestjs/common";
import { EntityManager, In } from "typeorm";
import { DocumentCollaborator } from "../../entities/dms/document/document-collaborator.entity";
import { Document } from "../../entities/dms/document/document.entity";
import { EmployeePosition } from "../../entities/iam/organization-structure/employee-position.entity";
import { Position } from "../../entities/iam/organization-structure/position.entity";
import { EDocumentCollaboratorRole } from "../../modules/only-office/only-office.type";
import { EEmployeePositionStatus } from "../../utils/enums/statuses/employee-position-status.enum";

const logger = new Logger("ShareDocumentsWithPosition");

export type TShareDocumentsWithPositionResult = {
	documentCount: number;
	recipientCount: number;
	collaboratorRowsSaved: number;
	skippedReason?: string;
};

/**
 * Grant DMS collaborator access on completed request-form documents so the
 * summary producer sees them under shared collaborations (GET …/collaborations/sub).
 */
export async function shareDocumentsWithPosition(
	manager: EntityManager,
	payload: {
		documentIds: string[];
		positionId: string;
		role?: EDocumentCollaboratorRole;
	},
): Promise<TShareDocumentsWithPositionResult> {
	const uniqueDocumentIds = [...new Set(payload.documentIds.filter(Boolean))];
	if (!uniqueDocumentIds.length || !payload.positionId) {
		return {
			documentCount: 0,
			recipientCount: 0,
			collaboratorRowsSaved: 0,
			skippedReason: "missing_document_ids_or_position",
		};
	}

	const position = await manager.getRepository(Position).findOne({
		where: { id: payload.positionId },
		select: { id: true, organizationId: true },
	});
	if (!position) {
		logger.warn(
			`shareDocumentsWithPosition: position not found (${payload.positionId})`,
		);
		return {
			documentCount: uniqueDocumentIds.length,
			recipientCount: 0,
			collaboratorRowsSaved: 0,
			skippedReason: "position_not_found",
		};
	}

	// Do not use nested TypeORM `select` on relations — it often drops
	// employee.userId and silently yields zero recipients.
	const memberPositions = await manager.getRepository(EmployeePosition).find({
		where: {
			positionId: payload.positionId,
			isCurrent: true,
			status: EEmployeePositionStatus.APPROVED,
		},
		relations: { employee: true },
	});

	const recipients = memberPositions
		.map((row) => ({
			employeePositionId: row.id!,
			userId: row.employee?.userId,
		}))
		.filter(
			(row): row is { employeePositionId: string; userId: string } =>
				!!row.userId,
		);

	const recipientUserIds = [...new Set(recipients.map((row) => row.userId))];
	if (!recipientUserIds.length) {
		logger.warn(
			`shareDocumentsWithPosition: no APPROVED current members on position ${payload.positionId}`,
		);
		return {
			documentCount: uniqueDocumentIds.length,
			recipientCount: 0,
			collaboratorRowsSaved: 0,
			skippedReason: "no_position_members",
		};
	}

	const documents = await manager.getRepository(Document).find({
		where: { id: In(uniqueDocumentIds) },
		select: { id: true, userId: true, organizationId: true },
	});

	const role = payload.role ?? EDocumentCollaboratorRole.EDITOR;
	const collabRepo = manager.getRepository(DocumentCollaborator);
	let collaboratorRowsSaved = 0;

	for (const document of documents) {
		if (document.organizationId !== position.organizationId) {
			logger.warn(
				`shareDocumentsWithPosition: org mismatch for document ${document.id}`,
			);
			continue;
		}

		const existing = await collabRepo.find({
			where: {
				documentId: document.id,
				userId: In(recipientUserIds),
			},
		});
		const existingByUserId = new Map(existing.map((row) => [row.userId, row]));

		const toSave: DocumentCollaborator[] = [];
		for (const member of recipients) {
			// Owner already has access; collaborations/sub also excludes owned docs.
			if (member.userId === document.userId) {
				continue;
			}

			const current = existingByUserId.get(member.userId);
			if (current?.role === EDocumentCollaboratorRole.OWNER) {
				continue;
			}
			if (current?.sharedUnitId) {
				continue;
			}

			toSave.push(
				collabRepo.create({
					...(current ?? {}),
					documentId: document.id,
					userId: member.userId,
					employeePositionId: member.employeePositionId,
					role,
					canDownload: true,
					isActive: true,
					sharedUnitId: null,
				}),
			);
		}

		if (toSave.length) {
			await collabRepo.save(toSave);
			collaboratorRowsSaved += toSave.length;
		}
	}

	logger.log(
		`shareDocumentsWithPosition: position=${payload.positionId} docs=${documents.length} recipients=${recipientUserIds.length} saved=${collaboratorRowsSaved}`,
	);

	return {
		documentCount: documents.length,
		recipientCount: recipientUserIds.length,
		collaboratorRowsSaved,
		skippedReason:
			collaboratorRowsSaved === 0 ? "no_collaborator_rows_created" : undefined,
	};
}
