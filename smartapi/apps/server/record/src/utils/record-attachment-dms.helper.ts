import { EntityManager, In } from "typeorm";
import { Document } from "@/so/entities/dms/document/document.entity";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERecordDmsLinkRole } from "@/so/utils/enums/statuses/request-form.enum";

const DMS_LINK_ROLE_ORDER: Record<string, number> = {
	[ERecordDmsLinkRole.PRIMARY_FORM]: 0,
	[ERecordDmsLinkRole.SUMMARY]: 1,
	[ERecordDmsLinkRole.ATTACHMENT]: 2,
};

type TDocxLinkCandidate = {
	documentId: string;
	role: string;
	isPrimary: boolean;
	fileInfo: MinioFileOptions;
};

export type TResolvedAttachmentFile = {
	fileInfo: MinioFileOptions;
	/** User-given DMS document title when the attachment mirrors a document. */
	documentName?: LocaleValidationDto | null;
	sourceDocumentId?: string | null;
};

export function isDocxFileInfo(info?: MinioFileOptions | null): boolean {
	const contentType = String(info?.contentType ?? "").toLowerCase();
	const name = String(info?.originalname ?? info?.fileName ?? "").toLowerCase();
	return (
		contentType.includes("wordprocessingml") ||
		contentType.includes("docx") ||
		name.endsWith(".docx")
	);
}

/**
 * Recover a DMS document id from a stamped / synced attachment path.
 * Prefer an id from `knownDocumentIds` when the path embeds several UUIDs
 * (e.g. `{recordId}-{documentId}-form`).
 */
export function extractSourceDocumentIdFromFileInfo(
	fileInfo?: MinioFileOptions | null,
	knownDocumentIds?: Iterable<string>,
): string | null {
	const fileName = String(fileInfo?.fileName ?? "");
	if (!fileName) {
		return null;
	}

	const known = [...(knownDocumentIds ?? [])].filter(Boolean);
	if (known.length) {
		const hit = known.find((id) => fileName.includes(id));
		if (hit) {
			return hit;
		}
	}

	const dmsMatch = fileName.match(
		/dms\/documents\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
	);
	return dmsMatch?.[1] ?? null;
}

export function isPdfFileInfo(info?: MinioFileOptions | null): boolean {
	const contentType = String(info?.contentType ?? "").toLowerCase();
	const name = String(info?.originalname ?? info?.fileName ?? "").toLowerCase();
	return contentType.includes("pdf") || name.endsWith(".pdf");
}

export function resolveStoredAttachmentFileInfo(
	attachment: Pick<RecordAttachment, "fileInfo" | "sealedFileInfo">,
): MinioFileOptions | undefined {
	return preferStoredAttachmentFileInfo(attachment);
}

function preferStoredAttachmentFileInfo(
	attachment: Pick<RecordAttachment, "fileInfo" | "sealedFileInfo">,
): MinioFileOptions | undefined {
	return attachment.sealedFileInfo ?? attachment.fileInfo;
}

function normalizeFileBaseName(info?: MinioFileOptions | null): string | null {
	const raw = info?.originalname ?? info?.fileName ?? "";
	const base = raw.trim().toLowerCase();
	return base || null;
}

function compareLinkCandidates(
	a: TDocxLinkCandidate,
	b: TDocxLinkCandidate,
): number {
	const roleDiff =
		(DMS_LINK_ROLE_ORDER[a.role] ?? 99) - (DMS_LINK_ROLE_ORDER[b.role] ?? 99);
	if (roleDiff !== 0) {
		return roleDiff;
	}
	if (a.isPrimary !== b.isPrimary) {
		return a.isPrimary ? -1 : 1;
	}
	return a.documentId.localeCompare(b.documentId);
}

async function loadDocxLinkCandidates(
	manager: EntityManager,
	recordId: string,
): Promise<TDocxLinkCandidate[]> {
	const links = await manager.getRepository(RecordDmsLink).find({
		where: { recordId },
		order: { isPrimary: "DESC" },
	});
	if (!links.length) {
		return [];
	}

	const documentIds = [...new Set(links.map((link) => link.documentId))];
	const versions = await manager.getRepository(DocumentVersion).find({
		where: { documentId: In(documentIds), isLatest: true },
		select: { documentId: true, fileInfo: true },
	});
	const fileInfoByDocumentId = new Map(
		versions.map((version) => [version.documentId, version.fileInfo]),
	);

	const candidates: TDocxLinkCandidate[] = [];
	for (const link of links) {
		const fileInfo = fileInfoByDocumentId.get(link.documentId);
		if (!fileInfo || !isDocxFileInfo(fileInfo)) {
			continue;
		}
		candidates.push({
			documentId: link.documentId,
			role: link.role,
			isPrimary: link.isPrimary,
			fileInfo,
		});
	}

	return candidates.sort(compareLinkCandidates);
}

function inferSourceDocumentId(
	attachment: Pick<RecordAttachment, "sourceDocumentId" | "fileInfo">,
	candidates: TDocxLinkCandidate[],
	claimedDocumentIds: Set<string>,
): string | null {
	if (attachment.sourceDocumentId) {
		return attachment.sourceDocumentId;
	}
	if (!isDocxFileInfo(attachment.fileInfo)) {
		return null;
	}

	const available = candidates.filter(
		(candidate) => !claimedDocumentIds.has(candidate.documentId),
	);
	if (!available.length) {
		return null;
	}

	// Path embedding is unambiguous when multiple forms share an upload filename.
	const fromPath = extractSourceDocumentIdFromFileInfo(
		attachment.fileInfo,
		available.map((candidate) => candidate.documentId),
	);
	if (
		fromPath &&
		available.some((candidate) => candidate.documentId === fromPath)
	) {
		return fromPath;
	}

	const attachmentName = normalizeFileBaseName(attachment.fileInfo);
	if (attachmentName) {
		const byExactName = available.filter(
			(candidate) =>
				normalizeFileBaseName(candidate.fileInfo) === attachmentName,
		);
		// Only accept an unambiguous name match — never steal another doc's id.
		if (byExactName.length === 1) {
			return byExactName[0].documentId;
		}
	}

	if (available.length === 1) {
		return available[0].documentId;
	}

	return null;
}

function buildAttachmentSourceDocumentMap(
	attachments: RecordAttachment[],
	candidates: TDocxLinkCandidate[],
): Map<string, string> {
	const map = new Map<string, string>();
	const claimed = new Set<string>();

	for (const attachment of attachments) {
		if (!attachment.id || !attachment.sourceDocumentId) {
			continue;
		}
		map.set(attachment.id, attachment.sourceDocumentId);
		claimed.add(attachment.sourceDocumentId);
	}

	const toInfer = attachments
		.filter(
			(attachment) =>
				attachment.id &&
				!attachment.sourceDocumentId &&
				!attachment.sealedFileInfo &&
				isDocxFileInfo(attachment.fileInfo),
		)
		.sort((a, b) => (a.id ?? "").localeCompare(b.id ?? ""));

	for (const attachment of toInfer) {
		const documentId = inferSourceDocumentId(attachment, candidates, claimed);
		if (documentId && attachment.id) {
			map.set(attachment.id, documentId);
			claimed.add(documentId);
		}
	}

	return map;
}

/**
 * Prefer live DMS bytes/path, but keep the attachment's stored original
 * upload filename when present so display title and original name stay distinct.
 */
function mergeLiveFileInfo(
	live: MinioFileOptions | undefined,
	fallback: MinioFileOptions | undefined,
): MinioFileOptions | undefined {
	if (!live && !fallback) {
		return undefined;
	}
	if (!live) {
		return fallback;
	}
	if (!fallback) {
		return live;
	}
	// Request-form finalize stores an immutable PDF on the attachment. Do not
	// let a stale live DMS DOCX override it when resolving downloads.
	if (isPdfFileInfo(fallback) && isDocxFileInfo(live)) {
		return fallback.originalname?.trim()
			? fallback
			: { ...fallback, originalname: live.originalname };
	}
	if (!fallback.originalname?.trim()) {
		return live;
	}
	return {
		...live,
		originalname: fallback.originalname,
	};
}

/**
 * Resolve stamped DMS file info for record attachments.
 * Uses `sourceDocumentId` when set; otherwise infers from `record_dms_links`
 * (DOCX links matched by filename, role, and stable sibling order).
 * Also returns `documentName` (user-given DMS title) separately from
 * `fileInfo.originalname` (upload / storage filename).
 */
export async function resolveLiveAttachmentFileInfoMap(
	manager: EntityManager,
	recordId: string,
	attachments: RecordAttachment[],
): Promise<Map<string, TResolvedAttachmentFile>> {
	const result = new Map<string, TResolvedAttachmentFile>();
	if (!attachments.length) {
		return result;
	}

	const candidates = await loadDocxLinkCandidates(manager, recordId);
	const sourceMap = buildAttachmentSourceDocumentMap(attachments, candidates);

	const documentIds = [...new Set(sourceMap.values())];
	const liveByDocumentId = new Map<string, MinioFileOptions>();
	const nameByDocumentId = new Map<string, LocaleValidationDto>();

	if (documentIds.length) {
		const [versions, documents] = await Promise.all([
			manager.getRepository(DocumentVersion).find({
				where: { documentId: In(documentIds), isLatest: true },
				select: { documentId: true, fileInfo: true },
			}),
			manager.getRepository(Document).find({
				where: { id: In(documentIds) },
				select: { id: true, name: true },
			}),
		]);
		for (const version of versions) {
			if (version.fileInfo) {
				liveByDocumentId.set(version.documentId, version.fileInfo);
			}
		}
		for (const document of documents) {
			if (document.id && document.name) {
				nameByDocumentId.set(document.id, document.name);
			}
		}
	}

	for (const attachment of attachments) {
		if (!attachment.id) {
			continue;
		}
		const storedFileInfo = preferStoredAttachmentFileInfo(attachment);
		if (
			attachment.sealedFileInfo &&
			storedFileInfo === attachment.sealedFileInfo
		) {
			const documentId =
				sourceMap.get(attachment.id) ?? attachment.sourceDocumentId ?? null;
			result.set(attachment.id, {
				fileInfo: attachment.sealedFileInfo,
				documentName: documentId
					? (nameByDocumentId.get(documentId) ?? null)
					: null,
				sourceDocumentId: documentId,
			});
			continue;
		}

		const fallback = storedFileInfo;
		const documentId = sourceMap.get(attachment.id);
		if (!documentId) {
			if (fallback) {
				result.set(attachment.id, {
					fileInfo: fallback,
					documentName: null,
					sourceDocumentId: null,
				});
			}
			continue;
		}

		const merged = mergeLiveFileInfo(
			liveByDocumentId.get(documentId),
			fallback,
		);
		if (!merged) {
			continue;
		}

		result.set(attachment.id, {
			fileInfo: merged,
			documentName: nameByDocumentId.get(documentId) ?? null,
			sourceDocumentId: documentId,
		});
	}

	return result;
}

export async function resolveLiveAttachmentFileInfo(
	manager: EntityManager,
	recordId: string,
	attachment: RecordAttachment,
	siblings: RecordAttachment[],
): Promise<MinioFileOptions> {
	const map = await resolveLiveAttachmentFileInfoMap(manager, recordId, [
		...siblings,
		...(attachment.id &&
		!siblings.some((sibling) => sibling.id === attachment.id)
			? [attachment]
			: []),
	]);

	if (attachment.id && map.has(attachment.id)) {
		return map.get(attachment.id)!.fileInfo;
	}

	return preferStoredAttachmentFileInfo(attachment) ?? attachment.fileInfo;
}

export async function resolveLiveAttachmentFile(
	manager: EntityManager,
	recordId: string,
	attachment: RecordAttachment,
	siblings: RecordAttachment[],
): Promise<TResolvedAttachmentFile> {
	const map = await resolveLiveAttachmentFileInfoMap(manager, recordId, [
		...siblings,
		...(attachment.id &&
		!siblings.some((sibling) => sibling.id === attachment.id)
			? [attachment]
			: []),
	]);

	if (attachment.id && map.has(attachment.id)) {
		return map.get(attachment.id)!;
	}

	return {
		fileInfo: preferStoredAttachmentFileInfo(attachment) ?? attachment.fileInfo,
		documentName: null,
		sourceDocumentId: attachment.sourceDocumentId ?? null,
	};
}
