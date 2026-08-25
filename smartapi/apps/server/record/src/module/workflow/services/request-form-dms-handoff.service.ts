import { Injectable, Logger } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import type { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import {
	shareDocumentsWithPosition,
	type TShareDocumentsWithPositionResult,
} from "@/so/utils/dms/share-documents-with-position.util";
import { safeSave } from "@/so/modules/mezgeb";
import {
	completesWithSummaryHandoff,
	resolveSummaryProducerPositionId,
} from "src/utils/request-form-workflow-mode.util";

export type TRequestFormHandoffResult = TShareDocumentsWithPositionResult & {
	recordId: string;
	summaryProducerPositionId: string | null;
	documentIds: string[];
	handoffAt: Date | null;
	skipped: boolean;
	message: string;
};

@Injectable()
export class RequestFormDmsHandoffService {
	private readonly logger = new Logger(RequestFormDmsHandoffService.name);

	async shareCompletedFormsIfNeeded(
		manager: EntityManager,
		recordId: string,
		definition: Pick<
			WorkflowDefinition,
			"completionMode" | "summaryProducerPositionId" | "steps"
		> | null,
	): Promise<TRequestFormHandoffResult> {
		if (!definition || !completesWithSummaryHandoff(definition)) {
			const message =
				"handoff skipped: completionMode is not handoff_to_summary";
			this.logger.debug(`${message} record=${recordId}`);
			return {
				recordId,
				summaryProducerPositionId: null,
				documentIds: [],
				documentCount: 0,
				recipientCount: 0,
				collaboratorRowsSaved: 0,
				handoffAt: null,
				skipped: true,
				message,
				skippedReason: "completion_mode_not_handoff",
			};
		}

		const summaryProducerPositionId =
			resolveSummaryProducerPositionId(definition);
		if (!summaryProducerPositionId) {
			const message =
				"handoff skipped: no handoff_to_summary step positionId (or summaryProducerPositionId) on workflow definition";
			this.logger.warn(`${message} record=${recordId}`);
			return {
				recordId,
				summaryProducerPositionId: null,
				documentIds: [],
				documentCount: 0,
				recipientCount: 0,
				collaboratorRowsSaved: 0,
				handoffAt: null,
				skipped: true,
				message,
				skippedReason: "missing_summary_producer_position",
			};
		}

		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: { documentId: true },
		});
		const documentIds = links.map((link) => link.documentId).filter(Boolean);
		if (!documentIds.length) {
			const message =
				"handoff skipped: no record_dms_links to share on this record";
			this.logger.warn(`${message} record=${recordId}`);
			return {
				recordId,
				summaryProducerPositionId,
				documentIds: [],
				documentCount: 0,
				recipientCount: 0,
				collaboratorRowsSaved: 0,
				handoffAt: null,
				skipped: true,
				message,
				skippedReason: "no_dms_links",
			};
		}

		const result = await shareDocumentsWithPosition(manager, {
			documentIds,
			positionId: summaryProducerPositionId,
		});

		const handoffAt = new Date();
		await safeSave(
			manager.getRepository(Record),
			{ id: recordId },
			{ requestFormHandoffAt: handoffAt },
		);

		if (!result.collaboratorRowsSaved) {
			const message =
				`handoff wrote 0 collaborator rows ` +
				`(docs=${result.documentCount}, recipients=${result.recipientCount}, reason=${result.skippedReason ?? "unknown"}). ` +
				`If every recipient already owns the documents, collaborations/sub will stay empty — set the handoff_to_summary step positionId to a different position.`;
			this.logger.warn(`${message} record=${recordId}`);
			return {
				recordId,
				summaryProducerPositionId,
				documentIds,
				...result,
				handoffAt,
				skipped: true,
				message,
			};
		}

		const message =
			`handoff shared ${result.collaboratorRowsSaved} collaborator row(s) ` +
			`to position ${summaryProducerPositionId}`;
		this.logger.log(`${message} record=${recordId}`);
		return {
			recordId,
			summaryProducerPositionId,
			documentIds,
			...result,
			handoffAt,
			skipped: false,
			message,
		};
	}
}
