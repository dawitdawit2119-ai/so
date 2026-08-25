import { createHash, randomUUID } from "node:crypto";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { FormActionSignature } from "@/so/entities/record/workflow/form-action-signature.entity";
import { FormSignatureStamp } from "@/so/entities/record/workflow/form-signature-stamp.entity";
import { bufferToPdf } from "@/so/modules/libre/doc-to-pdf-convertor";
import { safeSave } from "@/so/modules/mezgeb";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	EBase64Type,
	EMinioBucket,
	MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERequestFormSignatureSlot } from "@/so/utils/enums/statuses/request-form.enum";
import {
	ERequestFormSignAlignment,
	ERequestFormSignComponent,
} from "@/so/utils/enums/statuses/request-form.enum";
import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import PizZip from "pizzip";
import {
	extractSourceDocumentIdFromFileInfo,
	isDocxFileInfo,
} from "src/utils/record-attachment-dms.helper";
import { EntityManager, In } from "typeorm";
import {
	stampPdfPlaceholdersInWorker,
	type TPdfPlaceholderStamp,
} from "./workflow-pdf-stamp";

type TSlotMergeInput = {
	slot: ERequestFormSignatureSlot;
	name?: LocaleValidationDto | null;
	signatureFileInfo: MinioFileOptions;
	teeterFileInfo?: MinioFileOptions | null;
	hasTeeter: boolean;
};

type TRequestFormFields = NonNullable<RecordDmsLink["formFields"]>;

type TMergeTargets = {
	slots: ERequestFormSignatureSlot[];
	requiresBudgetCode: boolean;
	requiresBudgetAvailabilityChecker: boolean;
	actionPlaceholders: string[];
};

/**
 * Canonical request-form signature block (3 fixed columns):
 * row 1 — signature centered; row 2 — "Prepared By:" + teeter inline, same center axis.
 */
const CANONICAL_SLOT_PLACEHOLDERS: Record<ERequestFormSignatureSlot, string> = {
	[ERequestFormSignatureSlot.PREPARED_BY]: "{{Prepared By}}",
	[ERequestFormSignatureSlot.CHECKED_BY]: "{{Checked By}}",
	[ERequestFormSignatureSlot.APPROVED_BY]: "{{Approved By}}",
};

const SLOT_BLOCK_PLACEHOLDERS: Record<ERequestFormSignatureSlot, string[]> = {
	[ERequestFormSignatureSlot.PREPARED_BY]: [
		CANONICAL_SLOT_PLACEHOLDERS[ERequestFormSignatureSlot.PREPARED_BY],
	],
	[ERequestFormSignatureSlot.CHECKED_BY]: [
		CANONICAL_SLOT_PLACEHOLDERS[ERequestFormSignatureSlot.CHECKED_BY],
	],
	[ERequestFormSignatureSlot.APPROVED_BY]: [
		CANONICAL_SLOT_PLACEHOLDERS[ERequestFormSignatureSlot.APPROVED_BY],
	],
};

/** Alternate tokens for older templates (inline replace only). */
const SLOT_LEGACY_PLACEHOLDERS: Record<ERequestFormSignatureSlot, string[]> = {
	[ERequestFormSignatureSlot.PREPARED_BY]: [
		"{{preparedBy}}",
		"{{PreparedBy}}",
		"{{preparedByName}}",
		"{{Prepared_By}}",
	],
	[ERequestFormSignatureSlot.CHECKED_BY]: [
		"{{checkedBy}}",
		"{{CheckedBy}}",
		"{{checkedByName}}",
		"{{Checked_By}}",
	],
	[ERequestFormSignatureSlot.APPROVED_BY]: [
		"{{approvedBy}}",
		"{{ApprovedBy}}",
		"{{approvedByName}}",
		"{{Approved_By}}",
	],
};

const BUDGET_PLACEHOLDERS = {
	budgetCode: ["{{budgetCode}}", "{{Budget Code}}", "{{Budget_Code}}"],
	budgetAvailabilityCheckedBy: [
		"{{budgetAvailabilityCheckedBy}}",
		"{{Checked for availability of budget by}}",
	],
};

const SLOT_MERGE_ORDER: ERequestFormSignatureSlot[] = [
	ERequestFormSignatureSlot.PREPARED_BY,
	ERequestFormSignatureSlot.CHECKED_BY,
	ERequestFormSignatureSlot.APPROVED_BY,
];

const CANONICAL_SLOT_LABELS: Record<ERequestFormSignatureSlot, string> = {
	[ERequestFormSignatureSlot.PREPARED_BY]: "Prepared By: ",
	[ERequestFormSignatureSlot.CHECKED_BY]: "Checked By: ",
	[ERequestFormSignatureSlot.APPROVED_BY]: "Approved By: ",
};

/** Fixed column width for canonical 3-slot table (3 × 2880 = 8640 twips ≈ 6"). */
const CANONICAL_COLUMN_WIDTH_TWIPS = 2880;

type TStampLayoutMode = "canonical" | "inline" | "block";

@Injectable()
export class DocxFormMergeService {
	private readonly logger = new Logger(DocxFormMergeService.name);

	constructor(private readonly fileUploadService: FileUploadService) {}

	/**
	 * Bake stamps (+ optional budget text) into each linked DOCX as a new DocumentVersion,
	 * then mirror the stamped file onto record_attachments for the same source document.
	 */
	async mergeStampsIntoLinkedDocuments(
		manager: EntityManager,
		payload: {
			recordId: string;
			stamps: FormSignatureStamp[];
			formFieldsByDocumentId?: Map<string, TRequestFormFields>;
		},
	): Promise<void> {
		if (!payload.stamps.length) {
			return;
		}

		const documentIds = [...new Set(payload.stamps.map((s) => s.documentId))];

		for (const documentId of documentIds) {
			const formFields = payload.formFieldsByDocumentId?.get(documentId);
			await this.mergeRequestFormDocument(manager, {
				recordId: payload.recordId,
				documentId,
				formFields,
			});
		}
	}

	/**
	 * Full re-merge from the golden template: all stamp slots + budget fields.
	 */
	async mergeRequestFormDocument(
		manager: EntityManager,
		payload: {
			recordId: string;
			documentId: string;
			formFields?: TRequestFormFields;
		},
	): Promise<string | null> {
		const allStamps = await manager.getRepository(FormSignatureStamp).find({
			where: { recordId: payload.recordId, documentId: payload.documentId },
			order: { createdAt: "ASC" },
		});
		const actionSignatures = await manager
			.getRepository(FormActionSignature)
			.find({
				where: {
					recordId: payload.recordId,
					documentId: payload.documentId,
				},
				order: { createdAt: "ASC" },
			});

		const link = await manager.getRepository(RecordDmsLink).findOne({
			where: { recordId: payload.recordId, documentId: payload.documentId },
		});

		const formFields = payload.formFields ?? link?.formFields ?? undefined;

		const bySlot = new Map(allStamps.map((s) => [s.slot, s] as const));
		const orderedStamps = SLOT_MERGE_ORDER.map((slot) =>
			bySlot.get(slot),
		).filter(Boolean) as FormSignatureStamp[];

		const hasWork =
			orderedStamps.length > 0 ||
			actionSignatures.length > 0 ||
			!!formFields?.budgetCode ||
			!!formFields?.budgetAvailabilityCheckedBy;
		if (!hasWork) {
			return null;
		}

		const newVersionId = await this.mergeIntoDocument(manager, {
			recordId: payload.recordId,
			documentId: payload.documentId,
			stamps: orderedStamps.map((s) => ({
				slot: s.slot,
				name: s.name,
				signatureFileInfo: s.signatureFileInfo,
				teeterFileInfo: s.teeterFileInfo,
				hasTeeter: s.hasTeeter,
			})),
			actionSignatures,
			formFields,
		});

		if (!newVersionId) {
			return null;
		}

		await Promise.all([
			safeSave(
				manager.getRepository(RecordDmsLink),
				{ recordId: payload.recordId, documentId: payload.documentId },
				{ documentVersionId: newVersionId },
			),
			...allStamps.map((stamp) =>
				safeSave(
					manager.getRepository(FormSignatureStamp),
					{ id: stamp.id },
					{ documentVersionId: newVersionId },
				),
			),
			...actionSignatures.map((signature) =>
				safeSave(
					manager.getRepository(FormActionSignature),
					{ id: signature.id },
					{ documentVersionId: newVersionId },
				),
			),
		]);

		await this.syncRecordAttachmentFromVersion(
			manager,
			payload.recordId,
			payload.documentId,
			newVersionId,
		);

		return newVersionId;
	}

	private async mergeIntoDocument(
		manager: EntityManager,
		payload: {
			recordId: string;
			documentId: string;
			stamps: TSlotMergeInput[];
			actionSignatures: FormActionSignature[];
			formFields?: TRequestFormFields;
		},
	): Promise<string | null> {
		const golden = await this.resolveGoldenMasterVersion(
			manager,
			payload.recordId,
			payload.documentId,
			{
				slots: payload.stamps.map((stamp) => stamp.slot),
				requiresBudgetCode: !!payload.formFields?.budgetCode,
				requiresBudgetAvailabilityChecker:
					!!payload.formFields?.budgetAvailabilityCheckedBy,
				actionPlaceholders: payload.actionSignatures.map(
					(signature) => signature.placeholder,
				),
			},
		);

		const latest = await manager.getRepository(DocumentVersion).findOne({
			where: { documentId: payload.documentId, isLatest: true },
		});

		const contentType = String(golden.fileInfo.contentType ?? "").toLowerCase();
		const isDocx =
			contentType.includes("wordprocessingml") ||
			contentType.includes("docx") ||
			golden.fileInfo.fileName.toLowerCase().endsWith(".docx");
		if (!isDocx) {
			return this.mergeNonDocxIntoStampedPdf(manager, {
				documentId: payload.documentId,
				golden,
				latest,
				stamps: payload.stamps,
				actionSignatures: payload.actionSignatures,
				formFields: payload.formFields,
			});
		}

		// Edits made during the workflow live in `latest`, never in the golden
		// master, so re-rendering from golden threw them away while stamps and
		// budget fields — replayed from the DB — survived. Merge onto `latest`
		// whenever it still holds markers this round needs; a marker missing
		// there was consumed by an earlier merge, i.e. that stamp is already
		// baked in. Only when nothing at all can be applied do we fall back to
		// the full re-merge from golden.
		const pending = await this.resolvePendingMerge(golden, latest, payload);
		const sourceVersion = pending.version;

		const sourceBuffer = await this.fileUploadService.getBuffer({
			...sourceVersion.fileInfo,
			originalname:
				sourceVersion.fileInfo.originalname?.trim() || "request form document",
		});
		const zip = new PizZip(sourceBuffer);
		const documentXmlPath = "word/document.xml";
		const documentXmlFile = zip.file(documentXmlPath);
		if (!documentXmlFile) {
			throw new BadRequestException("invalid_docx_missing_document_xml");
		}

		let documentXml = this.ensureDrawingNamespaces(documentXmlFile.asText());
		const relsPath = "word/_rels/document.xml.rels";
		let relsXml = zip.file(relsPath)?.asText() ?? this.emptyRelsXml();
		this.ensureImageContentTypes(zip);

		let nextRelId = this.nextRelationshipId(relsXml);
		let mediaIndex = 1;

		const canonicalBounds: { start: number; end: number } | null =
			this.findCanonicalSignatureParagraphBounds(documentXml) ??
			this.findBuiltCanonicalTableBounds(documentXml);

		if (canonicalBounds) {
			const stampsBySlot = new Map(
				payload.stamps.map((stamp) => [stamp.slot, stamp] as const),
			);
			const built = await this.buildCanonicalSignatureTable({
				stampsBySlot,
				zip,
				relsXml,
				nextRelId,
				mediaIndex,
			});
			documentXml =
				documentXml.slice(0, canonicalBounds.start) +
				built.blockXml +
				documentXml.slice(canonicalBounds.end);
			relsXml = built.relsXml;
		} else {
			const oneLineLayout = this.documentUsesOneLineSlotLayout(documentXml);

			for (const stamp of pending.stamps) {
				const built = await this.buildSlotRunsForStamp({
					stamp,
					oneLineLayout,
					zip,
					relsXml,
					nextRelId,
					mediaIndex,
				});
				relsXml = built.relsXml;
				nextRelId = built.nextRelId;
				mediaIndex = built.mediaIndex;

				const blockPlaceholders = [
					...SLOT_BLOCK_PLACEHOLDERS[stamp.slot],
					...SLOT_LEGACY_PLACEHOLDERS[stamp.slot],
				];

				let replaced = false;
				for (const placeholder of blockPlaceholders) {
					const nextXml = this.replaceSlotBlock(
						documentXml,
						placeholder,
						built.inlineRuns,
						built.blockParagraph,
					);
					if (nextXml !== documentXml) {
						documentXml = nextXml;
						replaced = true;
						break;
					}
				}

				if (!replaced) {
					this.logger.warn(
						`No placeholder replaced for slot ${stamp.slot} in document ${payload.documentId} (tried: ${blockPlaceholders.join(", ")})`,
					);
				}
			}
		}

		if (pending.formFields?.budgetCode) {
			for (const placeholder of BUDGET_PLACEHOLDERS.budgetCode) {
				documentXml = this.replacePlaceholder(
					documentXml,
					placeholder,
					this.escapeXml(pending.formFields.budgetCode),
				);
			}
		}
		if (pending.formFields?.budgetAvailabilityCheckedBy) {
			const budgetSignature =
				pending.formFields.budgetAvailabilityCheckedBySignatureFileInfo;
			if (budgetSignature) {
				const budgetChecker: TSlotMergeInput = {
					slot: ERequestFormSignatureSlot.CHECKED_BY,
					name: {
						en: pending.formFields.budgetAvailabilityCheckedBy,
						am: pending.formFields.budgetAvailabilityCheckedBy,
					},
					signatureFileInfo: budgetSignature,
					teeterFileInfo: null,
					hasTeeter: false,
				};
				const built = await this.buildBudgetAvailabilityRuns({
					stamp: budgetChecker,
					zip,
					relsXml,
					nextRelId: this.nextRelationshipId(relsXml),
					mediaIndex: 100 + payload.stamps.length,
				});
				relsXml = built.relsXml;

				let replaced = false;
				for (const placeholder of BUDGET_PLACEHOLDERS.budgetAvailabilityCheckedBy) {
					const nextXml = this.replaceBudgetAvailabilityPlaceholder(
						documentXml,
						placeholder,
						built.inlineRuns,
					);
					if (nextXml !== documentXml) {
						documentXml = nextXml;
						replaced = true;
						break;
					}
				}
				if (!replaced) {
					const withLabelFallback = this.appendRunsToParagraphWithText(
						documentXml,
						"Checked for availability of budget by",
						built.inlineRuns,
					);
					if (withLabelFallback !== documentXml) {
						documentXml = withLabelFallback;
						this.logger.warn(
							`Budget availability placeholder was not found in document ${payload.documentId}; appended signature block to its label`,
						);
					} else {
						this.logger.warn(
							`No budget availability checker placeholder or label found in document ${payload.documentId}`,
						);
					}
				}
			} else {
				for (const placeholder of BUDGET_PLACEHOLDERS.budgetAvailabilityCheckedBy) {
					documentXml = this.replacePlaceholder(
						documentXml,
						placeholder,
						this.escapeXml(pending.formFields.budgetAvailabilityCheckedBy),
					);
				}
			}
		}

		for (const [index, actionSignature] of pending.actionSignatures.entries()) {
			if (
				actionSignature.textValue !== null &&
				actionSignature.textValue !== undefined
			) {
				const nextXml = this.replacePlaceholder(
					documentXml,
					actionSignature.placeholder,
					this.escapeXml(actionSignature.textValue),
				);
				if (nextXml === documentXml) {
					throw new BadRequestException(
						`write_placeholder_not_found:${actionSignature.placeholder}`,
					);
				}
				documentXml = nextXml;
				continue;
			}
			const built = await this.buildActionSignatureRuns({
				actionSignature,
				zip,
				relsXml,
				nextRelId: this.nextRelationshipId(relsXml),
				mediaIndex: 200 + index * 10,
			});
			relsXml = built.relsXml;
			const nextXml = this.replaceSlotBlock(
				documentXml,
				actionSignature.placeholder,
				built.inlineRuns,
				built.blockParagraph,
			);
			if (nextXml === documentXml) {
				throw new BadRequestException(
					`sign_placeholder_not_found:${actionSignature.placeholder}`,
				);
			}
			documentXml = nextXml;
		}

		zip.file(documentXmlPath, documentXml);
		zip.file(relsPath, relsXml);

		const editedBuffer = zip.generate({
			type: "nodebuffer",
			compression: "DEFLATE",
		}) as Buffer;

		const contentHash = createHash("sha256").update(editedBuffer).digest("hex");

		const uploadFileInfo = await this.fileUploadService.uploadBuffer(
			process.env.MINIO_BUCKET,
			EMinioBucket.DMS_DOCUMENTS,
			editedBuffer,
			`${payload.documentId}-form-stamp-${randomUUID()}`,
			{ contentType: EBase64Type.DOCX },
		);
		if (golden.fileInfo.originalname) {
			uploadFileInfo.originalname = golden.fileInfo.originalname;
		}

		const versionBase = latest ?? golden;
		await safeSave(
			manager.getRepository(DocumentVersion),
			{ documentId: payload.documentId },
			{ isLatest: false },
		);

		const created = await manager.getRepository(DocumentVersion).save(
			manager.getRepository(DocumentVersion).create({
				documentId: payload.documentId,
				versionNumber: (versionBase.versionNumber ?? 0) + 1,
				editorId: versionBase.editorId,
				isLatest: true,
				fileInfo: uploadFileInfo,
				contentHash,
				onlyOfficeSaveStatus: 6,
				ocrLanguage: versionBase.ocrLanguage,
			}),
		);

		await manager.getRepository(Document).update(payload.documentId, {
			updatedAt: new Date(),
		});

		return created.id ?? null;
	}

	/**
	 * Version to snapshot when linking a form to a request-form workflow.
	 * Prefers the client-provided version (filled in DMS before submit);
	 * otherwise uses the document's current latest version.
	 */
	async resolveContentSnapshotVersionId(
		manager: EntityManager,
		documentId: string,
		explicitVersionId?: string | null,
	): Promise<string> {
		if (explicitVersionId) {
			const explicit = await manager.getRepository(DocumentVersion).findOne({
				where: { id: explicitVersionId, documentId },
			});
			if (explicit?.fileInfo?.fileName) {
				return explicit.id;
			}
			// Stale / wrong version id (common after Adjustment) — fall through.
		}

		const latest = await manager.getRepository(DocumentVersion).findOne({
			where: { documentId, isLatest: true },
		});
		if (latest?.fileInfo?.fileName) {
			return latest.id;
		}

		const versions = await manager.getRepository(DocumentVersion).find({
			where: { documentId },
			order: { versionNumber: "DESC" },
		});
		const withFile = versions.find((version) => version.fileInfo?.fileName);
		if (withFile?.id) {
			return withFile.id;
		}

		throw new BadRequestException("document_version_not_found");
	}

	/**
	 * Pre-workflow content snapshot (user-filled fields + signature placeholders).
	 * Re-merge always starts here so fills made before workflow are preserved.
	 */
	private async resolveGoldenMasterVersion(
		manager: EntityManager,
		recordId: string,
		documentId: string,
		targets?: TMergeTargets,
	): Promise<DocumentVersion> {
		const link = await manager.getRepository(RecordDmsLink).findOne({
			where: { recordId, documentId },
		});

		const withPlaceholders = await this.findVersionWithMergeablePlaceholders(
			manager,
			documentId,
		);
		const withRequiredTargets = targets
			? await this.findVersionWithMergeTargets(manager, documentId, targets)
			: null;

		if (link?.baseDocumentVersionId) {
			const base = await manager.getRepository(DocumentVersion).findOne({
				where: { id: link.baseDocumentVersionId, documentId },
			});
			if (base?.fileInfo?.fileName) {
				const baseIsMergeable = targets
					? await this.versionHasMergeTargets(base.fileInfo, targets)
					: await this.versionHasMergeableSignaturePlaceholders(base.fileInfo);

				// Prefer a newer mustache-bearing version (preparer-filled snapshot)
				// over an older blank/poisoned golden.
				if (
					withRequiredTargets &&
					(withRequiredTargets.versionNumber ?? 0) > (base.versionNumber ?? 0)
				) {
					await safeSave(
						manager.getRepository(RecordDmsLink),
						{ id: link.id },
						{ baseDocumentVersionId: withRequiredTargets.id },
					);
					return withRequiredTargets;
				}

				if (baseIsMergeable) {
					return base;
				}

				// Stored golden is a stamped/remastered file (labels only). Heal.
				if (withRequiredTargets) {
					this.logger.warn(
						`Golden master ${link.baseDocumentVersionId} for document ${documentId} is missing merge targets; healing to version ${withRequiredTargets.id}`,
					);
					await safeSave(
						manager.getRepository(RecordDmsLink),
						{ id: link.id },
						{ baseDocumentVersionId: withRequiredTargets.id },
					);
					return withRequiredTargets;
				}

				// No version can satisfy every requested merge target. Keep the
				// existing base rather than replacing a working budget-code source
				// with a different version that could lose already-supported fields.
				this.logger.warn(
					`Golden master ${link.baseDocumentVersionId} for document ${documentId} cannot satisfy every merge target; retaining existing base`,
				);
				return base;
			} else {
				this.logger.warn(
					`Golden master ${link.baseDocumentVersionId} for document ${documentId} is missing; scanning versions`,
				);
			}
		}

		if (withRequiredTargets ?? withPlaceholders) {
			const selected = withRequiredTargets ?? withPlaceholders;
			if (link?.id && !link.baseDocumentVersionId) {
				await safeSave(
					manager.getRepository(RecordDmsLink),
					{ id: link.id },
					{ baseDocumentVersionId: selected.id },
				);
			}
			return selected;
		}

		const versions = await manager.getRepository(DocumentVersion).find({
			where: { documentId },
			order: { versionNumber: "DESC" },
		});
		const fallback = versions.find((v) => v.fileInfo?.fileName);
		if (!fallback?.fileInfo?.fileName) {
			throw new BadRequestException("document_version_not_found");
		}
		return fallback;
	}

	/**
	 * Keep the pre-workflow golden across Adjustment resubmit / bundle-link
	 * updates. Never promote a remastered/stamped "latest" to golden — that
	 * strips {{Checked By}} / {{Approved By}} and breaks later workflow stamps.
	 *
	 * Prefer the content-filled snapshot (fallback) / prior base over any older
	 * blank template that still happens to contain signature placeholders.
	 */
	async resolvePreservedGoldenVersionId(
		manager: EntityManager,
		documentId: string,
		previousBaseVersionId?: string | null,
		fallbackSnapshotId?: string | null,
	): Promise<string> {
		const versionRepo = manager.getRepository(DocumentVersion);

		const usableIfMergeable = async (
			versionId?: string | null,
		): Promise<string | null> => {
			if (!versionId) {
				return null;
			}
			const version = await versionRepo.findOne({
				where: { id: versionId, documentId },
				select: { id: true, fileInfo: true },
			});
			if (
				version?.fileInfo?.fileName &&
				(await this.versionHasMergeableSignaturePlaceholders(version.fileInfo))
			) {
				return version.id;
			}
			return null;
		};

		// 1) Prior golden from this record (content + placeholders from first submit)
		const fromPrevious = await usableIfMergeable(previousBaseVersionId);
		if (fromPrevious) {
			return fromPrevious;
		}

		// 2) Explicit snapshot (usually latest filled version at link time)
		const fromFallback = await usableIfMergeable(fallbackSnapshotId);
		if (fromFallback) {
			return fromFallback;
		}

		// 3) Newest version that still has mustache placeholders (not the oldest
		// blank template — ASC was wiping preparer-filled content).
		const withPlaceholders = await this.findVersionWithMergeablePlaceholders(
			manager,
			documentId,
		);
		if (withPlaceholders?.id) {
			return withPlaceholders.id;
		}

		// 4) Last resort: keep prior base / snapshot / latest even if detection fails
		for (const versionId of [previousBaseVersionId, fallbackSnapshotId]) {
			if (!versionId) {
				continue;
			}
			const version = await versionRepo.findOne({
				where: { id: versionId, documentId },
				select: { id: true, fileInfo: true },
			});
			if (version?.fileInfo?.fileName) {
				return version.id;
			}
		}

		const latest = await versionRepo.findOne({
			where: { documentId, isLatest: true },
			select: { id: true },
		});
		if (latest?.id) {
			return latest.id;
		}

		throw new BadRequestException("document_version_not_found");
	}

	private async findVersionWithMergeablePlaceholders(
		manager: EntityManager,
		documentId: string,
	): Promise<DocumentVersion | null> {
		const versions = await manager.getRepository(DocumentVersion).find({
			where: { documentId },
			// Newest first: preparer-filled snapshot still has {{placeholders}};
			// remastered/stamped versions do not. Oldest blank templates also have
			// placeholders — never prefer those over filled content.
			order: { versionNumber: "DESC" },
		});
		for (const version of versions) {
			if (!version.fileInfo?.fileName) {
				continue;
			}
			if (
				await this.versionHasMergeableSignaturePlaceholders(version.fileInfo)
			) {
				return version;
			}
		}
		return null;
	}

	/** Finds the newest version that can satisfy the exact merge being performed. */
	private async findVersionWithMergeTargets(
		manager: EntityManager,
		documentId: string,
		targets: TMergeTargets,
	): Promise<DocumentVersion | null> {
		const versions = await manager.getRepository(DocumentVersion).find({
			where: { documentId },
			order: { versionNumber: "DESC" },
		});
		for (const version of versions) {
			if (
				version.fileInfo?.fileName &&
				(await this.versionHasMergeTargets(version.fileInfo, targets))
			) {
				return version;
			}
		}
		return null;
	}

	/**
	 * Which of this round's merges the given version can still take, i.e. whose
	 * markers it has not consumed yet. `null` when the version is unreadable or
	 * is not a DOCX.
	 */
	private async resolvePendingMerge(
		golden: DocumentVersion,
		latest: DocumentVersion | null,
		payload: {
			stamps: TSlotMergeInput[];
			actionSignatures: FormActionSignature[];
			formFields?: TRequestFormFields;
		},
	): Promise<{
		version: DocumentVersion;
		stamps: TSlotMergeInput[];
		actionSignatures: FormActionSignature[];
		formFields?: TRequestFormFields;
	}> {
		const fromGolden = { version: golden, ...payload };
		if (
			!latest?.fileInfo?.fileName ||
			latest.id === golden.id ||
			!isDocxFileInfo(latest.fileInfo)
		) {
			return fromGolden;
		}

		const xml = await this.readDocumentXml(latest.fileInfo);
		if (xml === null) {
			return fromGolden;
		}
		const flat = xml.replace(/<[^>]+>/g, "");

		// A canonical signature table is rebuilt wholesale from every stamp, so
		// it stays reachable after an earlier merge consumed the slot markers.
		const rebuildsCanonicalTable =
			!!this.findCanonicalSignatureParagraphBounds(xml) ||
			!!this.findBuiltCanonicalTableBounds(xml);

		// The document is the source of truth for what has been merged: a slot or
		// action marker that is gone was consumed by an earlier merge, so that
		// stamp is already baked into `latest`. Do NOT second-guess this with row
		// timestamps — every stamp/sign step deletes and recreates its row, so
		// the row is always "newer" than the version it targets, and a timestamp
		// rule sends every mid-workflow edit back to golden (edits lost).
		const hasMarker = (stamp: TSlotMergeInput) =>
			[
				...SLOT_BLOCK_PLACEHOLDERS[stamp.slot],
				...SLOT_LEGACY_PLACEHOLDERS[stamp.slot],
			].some((placeholder) =>
				this.flatDocumentContainsPlaceholder(flat, placeholder),
			);

		const stamps = rebuildsCanonicalTable
			? payload.stamps
			: payload.stamps.filter(hasMarker);
		const actionSignatures = payload.actionSignatures.filter((signature) =>
			this.flatDocumentContainsPlaceholder(flat, signature.placeholder),
		);
		const budget = this.pendingFormFields(payload.formFields, flat);

		if (budget.blocked) {
			// A budget value changed after its placeholder was consumed: only a
			// full re-merge can apply it. Content-based, not timestamp-based.
			this.logger.warn(
				`Budget field changed after merge in latest version ${latest.id}; re-merging from golden master`,
			);
			return fromGolden;
		}

		if (!stamps.length && !actionSignatures.length && !budget.fields) {
			// Prefer preserving user edits in latest over discarding latest.
			// Apply payload stamps/signatures directly onto latest.
			return {
				version: latest,
				stamps: payload.stamps,
				actionSignatures: payload.actionSignatures,
				formFields: payload.formFields,
			};
		}

		return {
			version: latest,
			stamps,
			actionSignatures,
			formFields: budget.fields,
		};
	}

	/**
	 * Budget fields still unmerged in `flat`. `blocked` when a value has neither
	 * a placeholder to land in nor its own text already present — an edited
	 * budget code, which only a re-merge from golden can apply.
	 */
	private pendingFormFields(
		formFields: TRequestFormFields | undefined,
		flat: string,
	): { fields?: TRequestFormFields; blocked: boolean } {
		if (!formFields) {
			return { blocked: false };
		}
		const state = (value: string | undefined, placeholders: string[]) => {
			if (!value) {
				return "absent";
			}
			if (
				placeholders.some((placeholder) =>
					this.flatDocumentContainsPlaceholder(flat, placeholder),
				)
			) {
				return "pending";
			}
			return this.flatDocumentContainsPlaceholder(flat, value)
				? "merged"
				: "blocked";
		};

		const code = state(formFields.budgetCode, BUDGET_PLACEHOLDERS.budgetCode);
		const checker = state(
			formFields.budgetAvailabilityCheckedBy,
			BUDGET_PLACEHOLDERS.budgetAvailabilityCheckedBy,
		);
		if (code === "blocked" || checker === "blocked") {
			return { blocked: true };
		}
		if (code !== "pending" && checker !== "pending") {
			return { blocked: false };
		}
		return {
			blocked: false,
			fields: {
				...formFields,
				budgetCode: code === "pending" ? formFields.budgetCode : undefined,
				budgetAvailabilityCheckedBy:
					checker === "pending"
						? formFields.budgetAvailabilityCheckedBy
						: undefined,
			},
		};
	}

	private async readDocumentXml(
		fileInfo: MinioFileOptions,
	): Promise<string | null> {
		try {
			const buffer = await this.fileUploadService.getBuffer(fileInfo);
			const zip = new PizZip(buffer);
			return zip.file("word/document.xml")?.asText() ?? "";
		} catch {
			return null;
		}
	}

	/** document.xml with tags stripped; text order survives Word's run splits. */
	private async flatDocumentText(
		fileInfo: MinioFileOptions,
	): Promise<string | null> {
		const xml = await this.readDocumentXml(fileInfo);
		return xml === null ? null : xml.replace(/<[^>]+>/g, "");
	}

	private async versionHasMergeTargets(
		fileInfo: MinioFileOptions,
		targets: TMergeTargets,
	): Promise<boolean> {
		const flat = await this.flatDocumentText(fileInfo);
		if (flat === null) {
			return false;
		}
		const hasEverySignatureSlot = targets.slots.every((slot) =>
			[
				...SLOT_BLOCK_PLACEHOLDERS[slot],
				...SLOT_LEGACY_PLACEHOLDERS[slot],
			].some((placeholder) =>
				this.flatDocumentContainsPlaceholder(flat, placeholder),
			),
		);
		const hasBudgetAvailabilityTarget =
			!targets.requiresBudgetAvailabilityChecker ||
			BUDGET_PLACEHOLDERS.budgetAvailabilityCheckedBy.some((placeholder) =>
				this.flatDocumentContainsPlaceholder(flat, placeholder),
			);
		const hasBudgetCodeTarget =
			!targets.requiresBudgetCode ||
			BUDGET_PLACEHOLDERS.budgetCode.some((placeholder) =>
				this.flatDocumentContainsPlaceholder(flat, placeholder),
			);
		const hasActionTargets = targets.actionPlaceholders.every((placeholder) =>
			this.flatDocumentContainsPlaceholder(flat, placeholder),
		);
		return (
			hasEverySignatureSlot &&
			hasBudgetCodeTarget &&
			hasBudgetAvailabilityTarget &&
			hasActionTargets
		);
	}

	private flatDocumentContainsPlaceholder(
		flatDocumentXml: string,
		placeholder: string,
	): boolean {
		const normalize = (value: string) =>
			value.replace(/\s+/g, "").toLowerCase();
		return normalize(flatDocumentXml).includes(normalize(placeholder));
	}

	/**
	 * True only when a request-form signature-slot marker remains (not a
	 * generic mustache field or a baked "Checked By:" label).  Selecting a
	 * version merely because it has another form field such as {{budgetCode}}
	 * makes the later signature merge silently miss its target.
	 */
	private async versionHasMergeableSignaturePlaceholders(
		fileInfo: MinioFileOptions,
	): Promise<boolean> {
		try {
			const buffer = await this.fileUploadService.getBuffer(fileInfo);
			const zip = new PizZip(buffer);
			const documentXml = zip.file("word/document.xml")?.asText() ?? "";
			// Strip tags but keep text order — Word often splits "{{Prepared By}}"
			// across runs; flat text still contains the mustache form.
			const flat = documentXml.replace(/<[^>]+>/g, "");
			// Do NOT use countSlotMarkers here: remastered tables still contain
			// "Prepared By:" / "Checked By:" labels and would be mistaken for a
			// golden master, poisoning baseDocumentVersionId and blocking later stamps.
			// Also do not accept arbitrary {{...}} fields: a filled summary can
			// retain e.g. {{budgetCode}} after its signature markers are gone.
			return /\{\{\s*(?:prepared\s*_?\s*by(?:\s*name)?|checked\s*_?\s*by(?:\s*name)?|approved\s*_?\s*by(?:\s*name)?)\s*\}\}/i.test(
				flat,
			);
		} catch {
			return false;
		}
	}

	private async versionHasSignaturePlaceholders(
		fileInfo: MinioFileOptions,
	): Promise<boolean> {
		return this.versionHasMergeableSignaturePlaceholders(fileInfo);
	}

	/**
	 * Stable identity only: the `sourceDocumentId` column, or the document id
	 * embedded in a synced attachment path. Name / "single orphan" guessing is
	 * gone — a miss used to insert a fresh row on every workflow step, which is
	 * how one form turned into a copy per approver.
	 */
	private findTargetAttachmentForDocument(
		siblings: RecordAttachment[],
		documentId: string,
	): RecordAttachment | null {
		return (
			siblings.find(
				(attachment) =>
					attachment.sourceDocumentId === documentId ||
					(!attachment.sourceDocumentId &&
						extractSourceDocumentIdFromFileInfo(attachment.fileInfo, [
							documentId,
						]) === documentId),
			) ?? null
		);
	}

	private async hideStaleAttachmentSiblings(
		attachmentRepo: ReturnType<EntityManager["getRepository"]>,
		siblings: RecordAttachment[],
		target: RecordAttachment,
		documentId: string,
	): Promise<void> {
		// Only hide rows that clearly belong to *this* DMS document.
		// Never match on originalname alone — distinct forms often share an
		// upload filename (e.g. two Travel Advance DOCX copies).
		const hideIds = siblings
			.filter((attachment) => {
				if (!attachment.id || attachment.id === target.id) {
					return false;
				}
				if (attachment.sourceDocumentId === documentId) {
					return true;
				}
				if (attachment.sourceDocumentId) {
					return false;
				}
				return (
					extractSourceDocumentIdFromFileInfo(attachment.fileInfo, [
						documentId,
					]) === documentId
				);
			})
			.map((attachment) => attachment.id);

		if (!hideIds.length) {
			return;
		}

		await attachmentRepo
			.createQueryBuilder()
			.update(RecordAttachment)
			.set({ isCurrent: false })
			.whereInIds(hideIds)
			.execute();
	}

	/**
	 * Keep record_attachments in sync with the stamped DMS document version so
	 * downloads from the record module show Prepared/Checked/Approved stamps.
	 *
	 * Only the link-time sync may create a row (`createIfMissing`); every later
	 * stamp/finalize refresh updates in place, so a workflow can never grow a
	 * second copy of the same form.
	 */
	async syncRecordAttachmentFromVersion(
		manager: EntityManager,
		recordId: string,
		documentId: string,
		documentVersionId: string,
		options?: { createIfMissing?: boolean },
	): Promise<void> {
		const version = await manager.getRepository(DocumentVersion).findOne({
			where: { id: documentVersionId },
		});
		if (!version?.fileInfo?.fileName) {
			this.logger.warn(
				`sync attachment skipped: version ${documentVersionId} missing fileInfo`,
			);
			return;
		}

		const content = await manager.getRepository(RecordContent).findOne({
			where: { recordId, isCurrent: true },
		});
		if (!content?.id) {
			this.logger.warn(
				`No current content for record ${recordId}; skip attachment sync`,
			);
			return;
		}

		const attachmentRepo = manager.getRepository(RecordAttachment);
		const siblings = await attachmentRepo.find({
			where: { recordContentId: content.id, isCurrent: true },
		});

		let target = this.findTargetAttachmentForDocument(siblings, documentId);
		if (!target && !options?.createIfMissing) {
			this.logger.warn(
				`sync attachment skipped: no attachment row for record=${recordId} document=${documentId}`,
			);
			return;
		}

		const versionContentType = String(
			version.fileInfo.contentType ?? "",
		).toLowerCase();
		const versionName = String(
			version.fileInfo.originalname ?? version.fileInfo.fileName ?? "",
		).toLowerCase();
		const isPdfVersion =
			versionContentType.includes("pdf") || versionName.endsWith(".pdf");
		const attachmentExt = isPdfVersion ? "pdf" : "docx";
		const attachmentContentType = isPdfVersion
			? EBase64Type.PDF
			: EBase64Type.DOCX;

		const stampedBuffer = Buffer.from(
			await this.fileUploadService.getBuffer(version.fileInfo),
		);
		const uploaded = await this.fileUploadService.uploadBuffer(
			process.env.MINIO_BUCKET,
			EMinioBucket.ATTACHMENTS,
			stampedBuffer,
			`${recordId}-${documentId}-form`,
			{ contentType: attachmentContentType },
		);
		uploaded.originalname = await this.resolveRecordAttachmentOriginalName(
			manager,
			documentId,
			{
				extension: attachmentExt,
				existingAttachment: target,
				versionFileInfo: version.fileInfo,
			},
		);

		if (target?.id) {
			target.fileInfo = uploaded;
			target.sealedFileInfo = null;
			target.uploadedSuccessfully = true;
			target.sourceDocumentId = documentId;
			target.isCurrent = true;
			await attachmentRepo.save(target);
		} else {
			target = await attachmentRepo.save(
				attachmentRepo.create({
					recordContentId: content.id,
					fileInfo: uploaded,
					uploadedSuccessfully: true,
					isCurrent: true,
					sourceDocumentId: documentId,
				}),
			);
		}

		await this.hideStaleAttachmentSiblings(
			attachmentRepo,
			siblings,
			target,
			documentId,
		);

		this.logger.log(
			`Synced record attachment for record=${recordId} document=${documentId} attachment=${target.id}`,
		);
	}

	async syncRecordAttachmentsFromDmsLinks(
		manager: EntityManager,
		recordId: string,
		links: Array<{ documentId: string; documentVersionId?: string | null }>,
	): Promise<void> {
		const keepDocumentIds = new Set(
			links.map((link) => link.documentId).filter(Boolean),
		);

		for (const link of links) {
			let versionId = link.documentVersionId ?? null;
			if (!versionId) {
				const latest = await manager.getRepository(DocumentVersion).findOne({
					where: { documentId: link.documentId, isLatest: true },
					select: { id: true },
				});
				versionId = latest?.id ?? null;
			}
			if (!versionId) {
				continue;
			}
			await this.syncRecordAttachmentFromVersion(
				manager,
				recordId,
				link.documentId,
				versionId,
				{ createIfMissing: true },
			);
		}

		// Drop attachments for DMS docs removed from the link set (e.g. adjustment
		// resubmit with a different document). Otherwise both old and new show up.
		const content = await manager.getRepository(RecordContent).findOne({
			where: { recordId, isCurrent: true },
			select: { id: true },
		});
		if (!content?.id) {
			return;
		}

		const attachmentRepo = manager.getRepository(RecordAttachment);
		const currentAttachments = await attachmentRepo.find({
			where: { recordContentId: content.id, isCurrent: true },
			select: { id: true, sourceDocumentId: true },
		});
		const orphanIds = currentAttachments
			.filter(
				(attachment) =>
					!!attachment.sourceDocumentId &&
					!keepDocumentIds.has(attachment.sourceDocumentId),
			)
			.map((attachment) => attachment.id)
			.filter(Boolean);

		if (orphanIds.length) {
			await attachmentRepo
				.createQueryBuilder()
				.update(RecordAttachment)
				.set({ isCurrent: false })
				.whereInIds(orphanIds)
				.execute();
			this.logger.log(
				`Pruned ${orphanIds.length} stale DMS-linked attachment(s) for record=${recordId}`,
			);
		}
	}

	/**
	 * After request-form submit: users may only view these DMS docs.
	 * Stamp merge still writes new versions via this service (bypasses OnlyOffice).
	 */
	async lockDocumentsForRequestForm(
		manager: EntityManager,
		documentIds: string[],
	): Promise<void> {
		const ids = [...new Set(documentIds.filter(Boolean))];
		if (!ids.length) {
			return;
		}
		await manager.getRepository(Document).update(
			{ id: In(ids) },
			{
				isLockedForRequestForm: true,
				requestFormLockedAt: new Date(),
			},
		);
	}

	/**
	 * When a request form is returned for adjustment, unlock linked docs so the
	 * initiator can edit them before resubmitting.
	 */
	async unlockDocumentsForRequestForm(
		manager: EntityManager,
		documentIds: string[],
	): Promise<void> {
		const ids = [...new Set(documentIds.filter(Boolean))];
		if (!ids.length) {
			return;
		}
		await manager.getRepository(Document).update(
			{ id: In(ids) },
			{
				isLockedForRequestForm: false,
				requestFormLockedAt: null,
			},
		);
	}

	async unlockRecordLinkedDocumentsForRequestForm(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
			select: { documentId: true },
		});
		await this.unlockDocumentsForRequestForm(
			manager,
			links.map((link) => link.documentId),
		);
	}

	/**
	 * On workflow completion / send-to-RO: convert each linked DOCX form to an
	 * immutable PDF record attachment (Incoming/RO should open these, not the letter).
	 */
	async finalizeLinkedDocumentsAsPdf(
		manager: EntityManager,
		recordId: string,
	): Promise<void> {
		const links = await manager.getRepository(RecordDmsLink).find({
			where: { recordId },
		});
		if (!links.length) {
			return;
		}

		const failures: string[] = [];
		for (const link of links) {
			try {
				await this.convertLinkedDocumentAttachmentToPdf(
					manager,
					recordId,
					link.documentId,
					link.documentVersionId,
				);
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				failures.push(`${link.documentId}: ${message}`);
				this.logger.error(
					`Failed to finalize PDF for record ${recordId} document ${link.documentId}: ${message}`,
				);
			}
		}

		if (failures.length) {
			throw new BadRequestException(
				`request_form_pdf_finalize_failed: ${failures.join("; ")}`,
			);
		}
	}

	private async convertLinkedDocumentAttachmentToPdf(
		manager: EntityManager,
		recordId: string,
		documentId: string,
		preferredVersionId?: string | null,
	): Promise<void> {
		// Always prefer the latest stamped DOCX. The link's documentVersionId can
		// lag if a stamp write failed to update it; never finalize a stale golden.
		let version = await manager.getRepository(DocumentVersion).findOne({
			where: { documentId, isLatest: true },
		});
		if (!version?.fileInfo?.fileName && preferredVersionId) {
			version = await manager.getRepository(DocumentVersion).findOne({
				where: { id: preferredVersionId, documentId },
			});
		}
		if (!version?.fileInfo?.fileName) {
			this.logger.warn(
				`finalize PDF skipped: no version for document ${documentId}`,
			);
			return;
		}

		const contentType = String(
			version.fileInfo.contentType ?? "",
		).toLowerCase();
		const name = String(
			version.fileInfo.originalname ?? version.fileInfo.fileName ?? "",
		).toLowerCase();
		const isPdf = contentType.includes("pdf") || name.endsWith(".pdf");
		const isDocx =
			contentType.includes("wordprocessingml") ||
			contentType.includes("docx") ||
			name.endsWith(".docx");

		if (isPdf) {
			await this.syncRecordAttachmentFromVersion(
				manager,
				recordId,
				documentId,
				version.id,
			);
			return;
		}
		if (!isDocx) {
			this.logger.warn(
				`finalize PDF skipped: unsupported type for document ${documentId} (${contentType})`,
			);
			return;
		}

		const docxBuffer = Buffer.from(
			await this.fileUploadService.getBuffer(version.fileInfo),
		);
		const pdfBuffer = await bufferToPdf(docxBuffer, EBase64Type.DOCX);

		const content = await manager.getRepository(RecordContent).findOne({
			where: { recordId, isCurrent: true },
		});
		if (!content?.id) {
			this.logger.warn(
				`finalize PDF skipped: no current content for record ${recordId}`,
			);
			return;
		}

		const attachmentRepo = manager.getRepository(RecordAttachment);
		const siblings = await attachmentRepo.find({
			where: { recordContentId: content.id, isCurrent: true },
		});
		const target = this.findTargetAttachmentForDocument(siblings, documentId);

		const pdfOriginalName = await this.resolveRecordAttachmentOriginalName(
			manager,
			documentId,
			{
				extension: "pdf",
				existingAttachment: target,
				versionFileInfo: version.fileInfo,
			},
		);

		// 2) Also publish PDF as the latest DMS version so DMS / OnlyOffice view
		// the finalized form (docs are already locked for request-form).
		const uploadedDms = await this.fileUploadService.uploadBuffer(
			process.env.MINIO_BUCKET,
			EMinioBucket.DMS_DOCUMENTS,
			pdfBuffer,
			`${documentId}-form-final-pdf-${randomUUID()}`,
			{ contentType: EBase64Type.PDF },
		);
		uploadedDms.originalname = pdfOriginalName;

		const contentHash = createHash("sha256").update(pdfBuffer).digest("hex");
		await safeSave(
			manager.getRepository(DocumentVersion),
			{ documentId },
			{ isLatest: false },
		);
		const pdfVersion = await manager.getRepository(DocumentVersion).save(
			manager.getRepository(DocumentVersion).create({
				documentId,
				versionNumber: (version.versionNumber ?? 0) + 1,
				editorId: version.editorId,
				isLatest: true,
				fileInfo: uploadedDms,
				contentHash,
				onlyOfficeSaveStatus: 6,
				ocrLanguage: version.ocrLanguage,
			}),
		);

		await safeSave(
			manager.getRepository(RecordDmsLink),
			{ recordId, documentId },
			{ documentVersionId: pdfVersion.id },
		);

		await manager.getRepository(Document).update(documentId, {
			updatedAt: new Date(),
		});

		await this.syncRecordAttachmentFromVersion(
			manager,
			recordId,
			documentId,
			pdfVersion.id,
		);

		this.logger.log(
			`Finalized request-form PDF for record=${recordId} document=${documentId} version=${pdfVersion.id}`,
		);
	}

	async mergeBudgetFieldsIntoDocument(
		manager: EntityManager,
		payload: {
			recordId: string;
			documentId: string;
			formFields: TRequestFormFields;
		},
	): Promise<void> {
		await this.mergeRequestFormDocument(manager, payload);
	}

	/**
	 * Non-DOCX formats have no shared placeholder model. Convert supported Office
	 * documents to PDF and apply the workflow assets as a final, visible overlay.
	 */
	private async mergeNonDocxIntoStampedPdf(
		manager: EntityManager,
		payload: {
			documentId: string;
			golden: DocumentVersion;
			latest: DocumentVersion | null;
			stamps: TSlotMergeInput[];
			actionSignatures: FormActionSignature[];
			formFields?: TRequestFormFields;
		},
	): Promise<string | null> {
		const source = Buffer.from(
			await this.fileUploadService.getBuffer(payload.golden.fileInfo),
		);
		const stampedPdf = await stampPdfPlaceholdersInWorker({
			source,
			contentType: payload.golden.fileInfo.contentType,
			stamps: await this.buildPdfPlaceholderStamps(payload),
		});
		const uploaded = await this.fileUploadService.uploadBuffer(
			process.env.MINIO_BUCKET,
			EMinioBucket.DMS_DOCUMENTS,
			stampedPdf,
			`${payload.documentId}-workflow-stamp-${randomUUID()}`,
			{ contentType: EBase64Type.PDF },
		);
		uploaded.originalname = this.pdfName(payload.golden.fileInfo.originalname);

		const versionBase = payload.latest ?? payload.golden;
		await safeSave(
			manager.getRepository(DocumentVersion),
			{ documentId: payload.documentId },
			{ isLatest: false },
		);
		const created = await manager.getRepository(DocumentVersion).save(
			manager.getRepository(DocumentVersion).create({
				documentId: payload.documentId,
				versionNumber: (versionBase.versionNumber ?? 0) + 1,
				editorId: versionBase.editorId,
				isLatest: true,
				fileInfo: uploaded,
				contentHash: createHash("sha256").update(stampedPdf).digest("hex"),
				onlyOfficeSaveStatus: 6,
				ocrLanguage: versionBase.ocrLanguage,
			}),
		);
		return created.id;
	}

	private async buildPdfPlaceholderStamps(payload: {
		stamps: TSlotMergeInput[];
		actionSignatures: FormActionSignature[];
		formFields?: TRequestFormFields;
	}): Promise<TPdfPlaceholderStamp[]> {
		const image = async (fileInfo?: MinioFileOptions | null) =>
			fileInfo
				? {
						bytes: Buffer.from(
							await this.fileUploadService.getBuffer(fileInfo),
						),
						fileInfo,
					}
				: undefined;
		const targets: TPdfPlaceholderStamp[] = [];
		for (const stamp of payload.stamps) {
			for (const placeholder of [
				...SLOT_BLOCK_PLACEHOLDERS[stamp.slot],
				...SLOT_LEGACY_PLACEHOLDERS[stamp.slot],
			]) {
				targets.push({
					placeholder,
					signature: await image(stamp.signatureFileInfo),
					teeter: await image(stamp.teeterFileInfo),
				});
			}
		}
		for (const signature of payload.actionSignatures) {
			targets.push({
				placeholder: signature.placeholder,
				text: signature.textValue ?? undefined,
				signature: await image(signature.signatureFileInfo),
				teeter: await image(signature.teeterFileInfo),
			});
		}
		if (payload.formFields?.budgetCode) {
			for (const placeholder of BUDGET_PLACEHOLDERS.budgetCode) {
				targets.push({ placeholder, text: payload.formFields.budgetCode });
			}
		}
		if (payload.formFields?.budgetAvailabilityCheckedBy) {
			const signature = await image(
				payload.formFields.budgetAvailabilityCheckedBySignatureFileInfo,
			);
			for (const placeholder of BUDGET_PLACEHOLDERS.budgetAvailabilityCheckedBy) {
				targets.push(
					signature
						? { placeholder, signature }
						: {
								placeholder,
								text: payload.formFields.budgetAvailabilityCheckedBy,
							},
				);
			}
		}
		return targets;
	}

	private pdfName(originalName?: string): string {
		return `${(originalName ?? "request-form").replace(/\.[^/.]+$/, "")}.pdf`;
	}

	private findCanonicalSignatureParagraphBounds(
		documentXml: string,
	): { start: number; end: number; xml: string } | null {
		const openRe = /<w:p(?:\s[^>]*)?>/g;
		let openMatch: RegExpExecArray | null;
		while ((openMatch = openRe.exec(documentXml)) !== null) {
			const endTag = documentXml.indexOf("</w:p>", openMatch.index);
			if (endTag < 0) {
				continue;
			}
			const end = endTag + "</w:p>".length;
			const paraXml = documentXml.slice(openMatch.index, end);
			if (
				this.isCanonicalLabeledSignatureLine(paraXml) ||
				this.countSlotMarkersInFragment(paraXml) >= 3
			) {
				return { start: openMatch.index, end, xml: paraXml };
			}
		}
		return null;
	}

	/**
	 * A signature table this service built earlier: one row, one cell per slot,
	 * every canonical label present. Rebuilding it is how a later stamp reaches
	 * a document whose slot markers an earlier merge already consumed.
	 */
	private findBuiltCanonicalTableBounds(
		documentXml: string,
	): { start: number; end: number } | null {
		const openRe = /<w:tbl(?:\s[^>]*)?>/g;
		let openMatch: RegExpExecArray | null;
		while ((openMatch = openRe.exec(documentXml)) !== null) {
			const endTag = documentXml.indexOf("</w:tbl>", openMatch.index);
			if (endTag < 0) {
				continue;
			}
			const end = endTag + "</w:tbl>".length;
			const tableXml = documentXml.slice(openMatch.index, end);
			const rows = tableXml.match(/<w:tr(?:\s[^>]*)?>/g)?.length ?? 0;
			const cells = tableXml.match(/<w:tc(?:\s[^>]*)?>/g)?.length ?? 0;
			// Labels only, never mustache markers: a template that lays its own
			// signature row out as a table must keep the inline-replace path,
			// otherwise this would overwrite the template's layout wholesale.
			const flat = tableXml.replace(/<[^>]+>/g, "");
			const stillHasMarkers = SLOT_MERGE_ORDER.some((slot) =>
				[
					...SLOT_BLOCK_PLACEHOLDERS[slot],
					...SLOT_LEGACY_PLACEHOLDERS[slot],
				].some((placeholder) =>
					this.flatDocumentContainsPlaceholder(flat, placeholder),
				),
			);
			if (
				rows === 1 &&
				cells === SLOT_MERGE_ORDER.length &&
				!stillHasMarkers &&
				this.countSlotMarkersInFragment(tableXml) >= SLOT_MERGE_ORDER.length
			) {
				return { start: openMatch.index, end };
			}
		}
		return null;
	}

	private resolveStampImageDimensions(
		slot: ERequestFormSignatureSlot,
		kind: "signature" | "teeter",
		layout: TStampLayoutMode,
	): { widthPt: number; heightPx: number } {
		const isApproved = slot === ERequestFormSignatureSlot.APPROVED_BY;

		if (layout === "canonical" || layout === "inline") {
			if (kind === "signature") {
				return isApproved
					? { widthPt: 44, heightPx: 24 }
					: { widthPt: 52, heightPx: 28 };
			}
			// Teeters were clipping at ~18–22pt; give them more horizontal room.
			return isApproved
				? { widthPt: 32, heightPx: 24 }
				: { widthPt: 38, heightPx: 28 };
		}

		if (kind === "signature") {
			return isApproved
				? { widthPt: 58, heightPx: 30 }
				: { widthPt: 72, heightPx: 38 };
		}
		return isApproved
			? { widthPt: 48, heightPx: 42 }
			: { widthPt: 60, heightPx: 52 };
	}

	private buildCenteredParagraph(innerRuns: string): string {
		return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>${innerRuns}</w:p>`;
	}

	/** Label left of teeter; teeter anchored at column center (same axis as signature above). */
	private buildLabelTeeterParagraph(
		label: string,
		labelSize: number,
		teeterRun: string,
		columnWidthTwips: number,
	): string {
		const centerTabPos = Math.round(columnWidthTwips / 2);
		const pPr = `<w:pPr><w:tabs><w:tab w:val="center" w:pos="${centerTabPos}"/></w:tabs><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>`;
		return `<w:p>${pPr}${this.buildTextRun(label, labelSize)}<w:r><w:tab w:val="center"/></w:r>${teeterRun}</w:p>`;
	}

	private buildTableCell(paragraphs: string[], widthTwips: number): string {
		return `<w:tc><w:tcPr><w:tcW w:w="${widthTwips}" w:type="dxa"/><w:vAlign w:val="top"/></w:tcPr>${paragraphs.join("")}</w:tc>`;
	}

	private buildTextRun(text: string, fontHalfPoints = 18): string {
		return `<w:r><w:rPr><w:sz w:val="${fontHalfPoints}"/><w:szCs w:val="${fontHalfPoints}"/></w:rPr><w:t xml:space="preserve">${this.escapeXml(text)}</w:t></w:r>`;
	}

	private async embedActionSignatureImage(payload: {
		actionSignature: FormActionSignature;
		component:
			| ERequestFormSignComponent.SIGNATURE
			| ERequestFormSignComponent.TEETER;
		zip: PizZip;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}): Promise<{
		runXml: string;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}> {
		const fileInfo =
			payload.component === ERequestFormSignComponent.SIGNATURE
				? payload.actionSignature.signatureFileInfo
				: payload.actionSignature.teeterFileInfo;
		if (!fileInfo) {
			return {
				runXml: "",
				relsXml: payload.relsXml,
				nextRelId: payload.nextRelId,
				mediaIndex: payload.mediaIndex,
			};
		}

		const buffer = await this.fileUploadService.getBuffer({
			...fileInfo,
			originalname:
				fileInfo.originalname?.trim() ||
				`${payload.actionSignature.stepKey} ${payload.component}`,
		});
		const ext = this.extensionFor(fileInfo.contentType);
		const safeStepKey = payload.actionSignature.stepKey.replace(
			/[^a-zA-Z0-9_-]/g,
			"_",
		);
		const mediaName = `request_form_sign_${safeStepKey}_${payload.component}_${payload.mediaIndex}.${ext}`;
		payload.zip.file(`word/media/${mediaName}`, Buffer.from(buffer), {
			binary: true,
		});

		const relId = `rId${payload.nextRelId}`;
		const relsXml = this.appendRelationship(payload.relsXml, relId, mediaName);
		const dimensions =
			payload.component === ERequestFormSignComponent.SIGNATURE
				? { widthPt: 60, heightPx: 52 }
				: { widthPt: 48, heightPx: 42 };

		return {
			runXml: this.buildDrawingRunXml(
				relId,
				mediaName,
				dimensions.widthPt,
				dimensions.heightPx,
			),
			relsXml,
			nextRelId: payload.nextRelId + 1,
			mediaIndex: payload.mediaIndex + 1,
		};
	}

	private async buildActionSignatureRuns(payload: {
		actionSignature: FormActionSignature;
		zip: PizZip;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}): Promise<{
		inlineRuns: string;
		blockParagraph: string;
		relsXml: string;
	}> {
		let { relsXml, nextRelId, mediaIndex } = payload;
		const vertical =
			payload.actionSignature.alignment === ERequestFormSignAlignment.VERTICAL;
		const runs: string[] = [];

		for (const [
			index,
			component,
		] of payload.actionSignature.components.entries()) {
			if (index > 0) {
				runs.push(
					vertical ? "<w:r><w:br/></w:r>" : this.buildTextRun("  ", 18),
				);
			}

			if (component === ERequestFormSignComponent.NAME) {
				const name = this.formatName(payload.actionSignature.name);
				if (name) {
					runs.push(this.buildTextRun(name, 18));
				}
				continue;
			}

			const embedded = await this.embedActionSignatureImage({
				actionSignature: payload.actionSignature,
				component,
				zip: payload.zip,
				relsXml,
				nextRelId,
				mediaIndex,
			});
			relsXml = embedded.relsXml;
			nextRelId = embedded.nextRelId;
			mediaIndex = embedded.mediaIndex;
			if (embedded.runXml) {
				runs.push(embedded.runXml);
			}
		}

		const inlineRuns = runs.join("");
		return {
			inlineRuns,
			blockParagraph: this.buildSlotBlockParagraph(inlineRuns),
			relsXml,
		};
	}

	private async embedStampImage(payload: {
		stamp: TSlotMergeInput;
		kind: "signature" | "teeter";
		layout: TStampLayoutMode;
		zip: PizZip;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}): Promise<{
		runXml: string;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}> {
		const fileInfo =
			payload.kind === "signature"
				? payload.stamp.signatureFileInfo
				: payload.stamp.teeterFileInfo;
		if (!fileInfo) {
			return {
				runXml: "",
				relsXml: payload.relsXml,
				nextRelId: payload.nextRelId,
				mediaIndex: payload.mediaIndex,
			};
		}

		const { widthPt, heightPx } = this.resolveStampImageDimensions(
			payload.stamp.slot,
			payload.kind,
			payload.layout,
		);

		const stampLabel =
			payload.kind === "signature"
				? `${payload.stamp.slot} signature image`
				: `${payload.stamp.slot} stamp image`;
		const buffer = await this.fileUploadService.getBuffer({
			...fileInfo,
			originalname: fileInfo.originalname?.trim() || stampLabel,
		});
		const ext = this.extensionFor(fileInfo.contentType);
		const mediaName = `request_form_${payload.stamp.slot}_${payload.mediaIndex}.${ext}`;
		const mediaIndex = payload.mediaIndex + 1;

		payload.zip.file(`word/media/${mediaName}`, Buffer.from(buffer), {
			binary: true,
		});

		const relId = `rId${payload.nextRelId}`;
		const relsXml = this.appendRelationship(payload.relsXml, relId, mediaName);

		return {
			runXml: this.buildDrawingRunXml(relId, mediaName, widthPt, heightPx),
			relsXml,
			nextRelId: payload.nextRelId + 1,
			mediaIndex,
		};
	}

	private async buildSlotRunsForStamp(payload: {
		stamp: TSlotMergeInput;
		oneLineLayout: boolean;
		zip: PizZip;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}): Promise<{
		inlineRuns: string;
		blockParagraph: string;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}> {
		let { relsXml, nextRelId, mediaIndex } = payload;
		const displayName = payload.stamp.hasTeeter
			? ""
			: (this.formatName(payload.stamp.name) ?? "");

		const runParts: string[] = [];

		const layout: TStampLayoutMode = payload.oneLineLayout ? "inline" : "block";

		const signatureEmbedded = await this.embedStampImage({
			stamp: payload.stamp,
			kind: "signature",
			layout,
			zip: payload.zip,
			relsXml,
			nextRelId,
			mediaIndex,
		});
		relsXml = signatureEmbedded.relsXml;
		nextRelId = signatureEmbedded.nextRelId;
		mediaIndex = signatureEmbedded.mediaIndex;
		if (signatureEmbedded.runXml) {
			runParts.push(signatureEmbedded.runXml);
		}

		if (payload.stamp.hasTeeter && payload.stamp.teeterFileInfo) {
			runParts.push(`<w:r><w:br/></w:r>`);
			const teeterEmbedded = await this.embedStampImage({
				stamp: payload.stamp,
				kind: "teeter",
				layout,
				zip: payload.zip,
				relsXml,
				nextRelId,
				mediaIndex,
			});
			relsXml = teeterEmbedded.relsXml;
			nextRelId = teeterEmbedded.nextRelId;
			mediaIndex = teeterEmbedded.mediaIndex;
			if (teeterEmbedded.runXml) {
				runParts.push(teeterEmbedded.runXml);
			}
		} else if (displayName) {
			runParts.push(`<w:r><w:br/></w:r>`);
			runParts.push(
				this.buildTextRun(displayName, payload.oneLineLayout ? 16 : 18),
			);
		}

		const inlineRuns = runParts.join("");
		return {
			inlineRuns,
			blockParagraph: this.buildSlotBlockParagraph(inlineRuns),
			relsXml,
			nextRelId,
			mediaIndex,
		};
	}

	/** Budget filler is displayed inline as: Name - [signature image]. */
	private async buildBudgetAvailabilityRuns(payload: {
		stamp: TSlotMergeInput;
		zip: PizZip;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}): Promise<{
		inlineRuns: string;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}> {
		const displayName = this.formatName(payload.stamp.name) ?? "";
		const signatureEmbedded = await this.embedStampImage({
			stamp: payload.stamp,
			kind: "signature",
			layout: "inline",
			zip: payload.zip,
			relsXml: payload.relsXml,
			nextRelId: payload.nextRelId,
			mediaIndex: payload.mediaIndex,
		});
		const nameRuns = displayName
			? this.buildTextRun(`${displayName} - `, 18)
			: "";
		return {
			inlineRuns: `${nameRuns}${signatureEmbedded.runXml}`,
			relsXml: signatureEmbedded.relsXml,
			nextRelId: signatureEmbedded.nextRelId,
			mediaIndex: signatureEmbedded.mediaIndex,
		};
	}

	private async buildCanonicalSignatureTable(payload: {
		stampsBySlot: Map<ERequestFormSignatureSlot, TSlotMergeInput>;
		zip: PizZip;
		relsXml: string;
		nextRelId: number;
		mediaIndex: number;
	}): Promise<{ blockXml: string; relsXml: string }> {
		let { relsXml, nextRelId, mediaIndex } = payload;
		const columnCells: string[] = [];

		for (const slot of SLOT_MERGE_ORDER) {
			const stamp = payload.stampsBySlot.get(slot);
			const labelSize =
				slot === ERequestFormSignatureSlot.APPROVED_BY ? 14 : 16;
			const label = CANONICAL_SLOT_LABELS[slot];
			const paragraphs: string[] = [];

			if (stamp) {
				const signatureEmbedded = await this.embedStampImage({
					stamp,
					kind: "signature",
					layout: "canonical",
					zip: payload.zip,
					relsXml,
					nextRelId,
					mediaIndex,
				});
				relsXml = signatureEmbedded.relsXml;
				nextRelId = signatureEmbedded.nextRelId;
				mediaIndex = signatureEmbedded.mediaIndex;
				if (signatureEmbedded.runXml) {
					paragraphs.push(
						this.buildCenteredParagraph(signatureEmbedded.runXml),
					);
				}

				if (stamp.hasTeeter && stamp.teeterFileInfo) {
					const teeterEmbedded = await this.embedStampImage({
						stamp,
						kind: "teeter",
						layout: "canonical",
						zip: payload.zip,
						relsXml,
						nextRelId,
						mediaIndex,
					});
					relsXml = teeterEmbedded.relsXml;
					nextRelId = teeterEmbedded.nextRelId;
					mediaIndex = teeterEmbedded.mediaIndex;
					if (teeterEmbedded.runXml) {
						paragraphs.push(
							this.buildLabelTeeterParagraph(
								label,
								labelSize,
								teeterEmbedded.runXml,
								CANONICAL_COLUMN_WIDTH_TWIPS,
							),
						);
					} else {
						paragraphs.push(
							this.buildCenteredParagraph(this.buildTextRun(label, labelSize)),
						);
					}
				} else {
					const displayName = this.formatName(stamp.name);
					const bottomRuns = displayName
						? `${this.buildTextRun(label, labelSize)}${this.buildTextRun(displayName, labelSize)}`
						: this.buildTextRun(label, labelSize);
					paragraphs.push(this.buildCenteredParagraph(bottomRuns));
				}
			} else {
				paragraphs.push(
					this.buildCenteredParagraph(this.buildTextRun(label, labelSize)),
				);
			}

			columnCells.push(
				this.buildTableCell(paragraphs, CANONICAL_COLUMN_WIDTH_TWIPS),
			);
		}

		const totalWidth = CANONICAL_COLUMN_WIDTH_TWIPS * SLOT_MERGE_ORDER.length;
		const gridCols = SLOT_MERGE_ORDER.map(
			() => `<w:gridCol w:w="${CANONICAL_COLUMN_WIDTH_TWIPS}"/>`,
		).join("");

		const blockXml = `<w:tbl><w:tblPr><w:tblW w:w="${totalWidth}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${gridCols}</w:tblGrid><w:tr>${columnCells.join("")}</w:tr></w:tbl>`;

		return { blockXml, relsXml };
	}

	private buildSlotBlockParagraph(innerRunsXml: string): string {
		return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="60" w:line="240" w:lineRule="auto"/></w:pPr>${innerRunsXml}</w:p>`;
	}

	private visibleTextFromXml(xml: string): string {
		return xml
			.replace(/<w:pPr\b[\s\S]*?<\/w:pPr>/g, "")
			.replace(/<[^>]+>/g, "")
			.replace(/\s+/g, " ")
			.trim();
	}

	/** True when 2+ signature slot tokens sit on the same line (one paragraph or table row). */
	private documentUsesOneLineSlotLayout(documentXml: string): boolean {
		const openRe = /<w:p(?:\s[^>]*)?>/g;
		let openMatch: RegExpExecArray | null;
		while ((openMatch = openRe.exec(documentXml)) !== null) {
			const endTag = documentXml.indexOf("</w:p>", openMatch.index);
			if (endTag < 0) {
				continue;
			}
			const paraXml = documentXml.slice(openMatch.index, endTag + 6);
			if (this.isCanonicalLabeledSignatureLine(paraXml)) {
				return true;
			}
			if (this.countSlotMarkersInFragment(paraXml) >= 2) {
				return true;
			}
		}

		const rowRe = /<w:tr(?:\s[^>]*)?>/g;
		let rowMatch: RegExpExecArray | null;
		while ((rowMatch = rowRe.exec(documentXml)) !== null) {
			const endTag = documentXml.indexOf("</w:tr>", rowMatch.index);
			if (endTag < 0) {
				continue;
			}
			const rowXml = documentXml.slice(rowMatch.index, endTag + 7);
			if (this.isCanonicalLabeledSignatureLine(rowXml)) {
				return true;
			}
			if (this.countSlotMarkersInFragment(rowXml) >= 2) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Prepared By: {{Prepared By}}    Checked By: {{Checked By}}    Approved By: {{Approved By}}
	 */
	private isCanonicalLabeledSignatureLine(fragmentXml: string): boolean {
		const flat = fragmentXml.replace(/<[^>]+>/g, " ");
		return (
			/prepared[\s_]*by\s*:/i.test(flat) &&
			/checked[\s_]*by\s*:/i.test(flat) &&
			/approved[\s_]*by\s*:/i.test(flat) &&
			this.countSlotMarkersInFragment(fragmentXml) >= 3
		);
	}

	private countSlotMarkersInFragment(fragmentXml: string): number {
		const flat = fragmentXml.replace(/<[^>]+>/g, " ").toLowerCase();
		let count = 0;
		if (/prepared[\s_]*by|preparedby/i.test(flat)) {
			count += 1;
		}
		if (/checked[\s_]*by|checkedby/i.test(flat)) {
			count += 1;
		}
		if (/approved[\s_]*by|approvedby/i.test(flat)) {
			count += 1;
		}
		return count;
	}

	private paragraphHasMultipleSlotMarkers(paraXml: string): boolean {
		return this.countSlotMarkersInFragment(paraXml) >= 2;
	}

	/**
	 * Replace a slot placeholder without destroying sibling placeholders or
	 * static labels on the canonical one-line signature row.
	 */
	private replaceSlotBlock(
		xml: string,
		placeholder: string,
		inlineRuns: string,
		blockParagraph: string,
	): string {
		const pattern = this.placeholderRegex(placeholder);
		let match: RegExpExecArray | null = null;

		if (pattern) {
			pattern.lastIndex = 0;
			match = pattern.exec(xml);
		} else if (xml.includes(placeholder)) {
			const index = xml.indexOf(placeholder);
			match = {
				0: placeholder,
				index,
				input: xml,
			} as RegExpExecArray;
		}

		if (!match || match.index === undefined) {
			return xml;
		}

		const para = this.findEnclosingParagraph(xml, match.index);
		const paraXml = para ? xml.slice(para.start, para.end) : null;

		const cell = para ? null : this.findEnclosingTableCell(xml, match.index);
		const cellXml = cell ? xml.slice(cell.start, cell.end) : null;

		const contextXml = paraXml ?? cellXml ?? xml;
		const canonicalLine = this.isCanonicalLabeledSignatureLine(contextXml);
		const multiSlotOnLine = this.paragraphHasMultipleSlotMarkers(contextXml);

		if (canonicalLine || multiSlotOnLine) {
			return (
				xml.slice(0, match.index) +
				inlineRuns +
				xml.slice(match.index + match[0].length)
			);
		}

		if (!para) {
			return (
				xml.slice(0, match.index) +
				inlineRuns +
				xml.slice(match.index + match[0].length)
			);
		}

		const paraVisible = this.visibleTextFromXml(paraXml);
		const tokenVisible = this.visibleTextFromXml(match[0]);
		const placeholderVisible = this.visibleTextFromXml(placeholder);

		const placeholderAlone =
			paraVisible === placeholderVisible ||
			paraVisible === tokenVisible ||
			paraVisible.replace(/\s/g, "") === placeholderVisible.replace(/\s/g, "");

		if (placeholderAlone) {
			return xml.slice(0, para.start) + blockParagraph + xml.slice(para.end);
		}

		return (
			xml.slice(0, match.index) +
			inlineRuns +
			xml.slice(match.index + match[0].length)
		);
	}

	/**
	 * The Budget availability marker commonly shares a paragraph with its label.
	 * Inserting <w:r> drawing runs into the token itself would nest runs inside
	 * <w:t>, which is invalid DOCX and is discarded by Word/LibreOffice. Replace
	 * that paragraph as valid Word XML while retaining the displayed label.
	 */
	private replaceBudgetAvailabilityPlaceholder(
		xml: string,
		placeholder: string,
		inlineRuns: string,
	): string {
		const pattern = this.placeholderRegex(placeholder);
		if (!pattern) {
			return xml;
		}
		pattern.lastIndex = 0;
		const match = pattern.exec(xml);
		if (!match || match.index === undefined) {
			return xml;
		}
		const paragraph = this.findEnclosingParagraph(xml, match.index);
		if (!paragraph) {
			return xml;
		}
		const paragraphXml = xml.slice(paragraph.start, paragraph.end);
		const visibleParagraph = this.visibleTextFromXml(paragraphXml);
		const visiblePlaceholder = this.visibleTextFromXml(match[0]);
		const label = visibleParagraph
			.replace(visiblePlaceholder, "")
			.replace(/\s+$/, "");
		const labelRun = label ? this.buildTextRun(`${label} `, 18) : "";
		const replacement = `<w:p><w:pPr><w:spacing w:before="0" w:after="60" w:line="240" w:lineRule="auto"/></w:pPr>${labelRun}${inlineRuns}</w:p>`;
		return (
			xml.slice(0, paragraph.start) + replacement + xml.slice(paragraph.end)
		);
	}

	private findEnclosingTableCell(
		xml: string,
		index: number,
	): { start: number; end: number } | null {
		const openRe = /<w:tc(?:\s[^>]*)?>/g;
		let start = -1;
		let openMatch: RegExpExecArray | null;
		while ((openMatch = openRe.exec(xml)) !== null) {
			if (openMatch.index > index) {
				break;
			}
			start = openMatch.index;
		}
		if (start < 0) {
			return null;
		}

		const endTag = xml.indexOf("</w:tc>", index);
		if (endTag < 0 || endTag < start) {
			return null;
		}
		return { start, end: endTag + "</w:tc>".length };
	}

	/**
	 * Word may split a displayed budget marker across runs or replace the marker
	 * with a plain label before this service receives the document. In that case,
	 * keep the label and append the generated name/signature runs in its paragraph.
	 */
	private appendRunsToParagraphWithText(
		xml: string,
		text: string,
		runs: string,
	): string {
		const normalizedText = text.replace(/\s+/g, " ").trim().toLowerCase();
		const openRe = /<w:p(?:\s[^>]*)?>/g;
		let openMatch: RegExpExecArray | null;
		while ((openMatch = openRe.exec(xml)) !== null) {
			const endTag = xml.indexOf("</w:p>", openMatch.index);
			if (endTag < 0) {
				continue;
			}
			const end = endTag + "</w:p>".length;
			const paragraph = xml.slice(openMatch.index, end);
			const visibleText = this.visibleTextFromXml(paragraph)
				.replace(/\s+/g, " ")
				.trim()
				.toLowerCase();
			if (!visibleText.includes(normalizedText)) {
				continue;
			}
			return (
				xml.slice(0, endTag) + `<w:r><w:tab/></w:r>${runs}` + xml.slice(endTag)
			);
		}
		return xml;
	}

	private buildDrawingRunXml(
		relId: string,
		name: string,
		widthPt: number,
		heightPx: number,
	): string {
		const cx = Math.round((widthPt / 72) * 914400);
		const cy = Math.round((heightPx / 96) * 914400);
		const docPrId = Math.floor(Math.random() * 100000) + 1;
		return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${docPrId}" name="${this.escapeXml(name)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="${this.escapeXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
	}

	private ensureImageContentTypes(zip: PizZip): void {
		const path = "[Content_Types].xml";
		const file = zip.file(path);
		if (!file) {
			return;
		}
		let xml = file.asText();
		const defaults: Array<[string, string]> = [
			["png", "image/png"],
			["jpeg", "image/jpeg"],
			["jpg", "image/jpeg"],
			["gif", "image/gif"],
		];
		for (const [ext, contentType] of defaults) {
			const already = new RegExp(`Extension="${ext}"`, "i").test(xml);
			if (!already) {
				xml = xml.replace(
					"</Types>",
					`<Default Extension="${ext}" ContentType="${contentType}"/></Types>`,
				);
			}
		}
		zip.file(path, xml);
	}

	private findEnclosingParagraph(
		xml: string,
		index: number,
	): { start: number; end: number } | null {
		const openRe = /<w:p(?:\s[^>]*)?>/g;
		let start = -1;
		let openMatch: RegExpExecArray | null;
		while ((openMatch = openRe.exec(xml)) !== null) {
			if (openMatch.index > index) {
				break;
			}
			start = openMatch.index;
		}
		if (start < 0) {
			return null;
		}

		const endTag = xml.indexOf("</w:p>", index);
		if (endTag < 0 || endTag < start) {
			return null;
		}
		return { start, end: endTag + "</w:p>".length };
	}

	private replacePlaceholder(
		xml: string,
		placeholder: string,
		replacement: string,
	): string {
		const pattern = this.placeholderRegex(placeholder);
		if (!pattern) {
			return xml.split(placeholder).join(replacement);
		}
		return xml.replace(pattern, replacement);
	}

	private placeholderRegex(placeholder: string): RegExp | null {
		if (!placeholder.startsWith("{{") || !placeholder.endsWith("}}")) {
			return null;
		}
		// Word may split a placeholder at any character boundary, including
		// between the opening braces ("{" + "{Signed By" + "}}"). Match
		// text and XML run boundaries between every character so configured
		// action signatures are handled exactly like the existing slot markers.
		const runBoundary = "(?:<[^>]+>|\\s)*";
		return new RegExp(
			placeholder
				.split("")
				.map((character) => this.escapeRegExp(character))
				.join(runBoundary),
			"g",
		);
	}

	private appendRelationship(
		relsXml: string,
		relId: string,
		mediaName: string,
	): string {
		const relationship = `<Relationship Id="${relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${mediaName}"/>`;
		if (relsXml.includes("</Relationships>")) {
			return relsXml.replace(
				"</Relationships>",
				`${relationship}</Relationships>`,
			);
		}
		return this.emptyRelsXml().replace(
			"</Relationships>",
			`${relationship}</Relationships>`,
		);
	}

	private ensureDrawingNamespaces(documentXml: string): string {
		const rootMatch = documentXml.match(/<w:document\b[^>]*>/);
		if (!rootMatch) {
			return documentXml;
		}
		let root = rootMatch[0];
		const required: Array<[string, string]> = [
			[
				"xmlns:wp",
				"http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
			],
			["xmlns:a", "http://schemas.openxmlformats.org/drawingml/2006/main"],
			["xmlns:pic", "http://schemas.openxmlformats.org/drawingml/2006/picture"],
			[
				"xmlns:r",
				"http://schemas.openxmlformats.org/officeDocument/2006/relationships",
			],
		];
		for (const [attr, value] of required) {
			if (!root.includes(`${attr}=`)) {
				root = root.replace(">", ` ${attr}="${value}">`);
			}
		}
		return documentXml.replace(rootMatch[0], root);
	}

	private nextRelationshipId(relsXml: string): number {
		const ids = [...relsXml.matchAll(/Id="rId(\d+)"/g)].map((m) =>
			Number(m[1]),
		);
		return (ids.length ? Math.max(...ids) : 0) + 1;
	}

	private emptyRelsXml(): string {
		return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
	}

	private extensionFor(contentType?: string): string {
		const normalized = String(contentType ?? "")
			.toLowerCase()
			.split(";")[0]
			.trim();
		if (normalized.includes("jpeg") || normalized.includes("jpg")) {
			return "jpeg";
		}
		if (normalized.includes("gif")) {
			return "gif";
		}
		return "png";
	}

	private formatName(name?: LocaleValidationDto | null): string | undefined {
		if (!name) return undefined;
		return name.en || name.am || undefined;
	}

	/**
	 * Prefer the name already on the record attachment (when linked to this
	 * document), then the version upload filename. Always normalize to the
	 * target extension. Document.name is returned separately as `documentName`
	 * on record APIs — never copy it into `fileInfo.originalname`.
	 */
	private async resolveRecordAttachmentOriginalName(
		_manager: EntityManager,
		documentId: string,
		options: {
			extension: "docx" | "pdf";
			existingAttachment?: RecordAttachment | null;
			versionFileInfo?: MinioFileOptions | null;
		},
	): Promise<string> {
		const withExt = (raw: string): string => {
			const base = raw.trim().replace(/\.(docx|pdf)$/i, "");
			return base
				? `${base}.${options.extension}`
				: `request-form.${options.extension}`;
		};

		// Only reuse an existing attachment name when it already belongs to this
		// DMS document — otherwise a prior wrong match permanently swaps titles.
		const existingBelongsToDocument =
			options.existingAttachment?.sourceDocumentId === documentId;
		const existing = existingBelongsToDocument
			? options.existingAttachment?.fileInfo?.originalname?.trim()
			: undefined;
		if (existing) {
			return withExt(existing);
		}

		const fromVersion =
			options.versionFileInfo?.originalname?.trim() ||
			options.versionFileInfo?.fileName?.split("/").pop()?.trim();
		if (fromVersion) {
			return withExt(fromVersion);
		}

		// Do not use Document.name here — that is returned as `documentName` on
		// record APIs and must stay distinct from the upload originalname.
		return `request-form.${options.extension}`;
	}

	private escapeXml(value: string): string {
		return value
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&apos;");
	}

	private escapeRegExp(value: string): string {
		return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	}
}
