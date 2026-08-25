import type { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import {
	ERecordDmsLinkRole,
	ERequestFormBundleMode,
	ERequestFormSubmissionMode,
} from "@/so/utils/enums/statuses/request-form.enum";
import { isLetterBundleMode } from "./request-form-workflow-mode.util";

export type TRequestFormStampTargetLink = Pick<
	RecordDmsLink,
	"documentId" | "documentVersionId" | "role" | "isPrimary"
>;

/**
 * Which DMS links receive workflow signature stamps.
 *
 * - Letter bundle: stamp every linked attached form. The covering letter is the
 *   SmartOffice record itself (not a DMS doc). Merge skips missing placeholders.
 * - Phase 1 (attachment_only): stamp client forms (`primary_form`) only.
 * - Phase 2 (with_letter): stamp `summary` only.
 */
export function filterLinksForWorkflowStamping(
	links: TRequestFormStampTargetLink[],
	submissionMode: ERequestFormSubmissionMode | null | undefined,
	bundleMode?: ERequestFormBundleMode | null,
): TRequestFormStampTargetLink[] {
	if (!links.length) {
		return [];
	}

	if (isLetterBundleMode(bundleMode)) {
		return links;
	}

	if (submissionMode === ERequestFormSubmissionMode.ATTACHMENT_ONLY) {
		const primaryForms = links.filter(
			(link) => link.role === ERecordDmsLinkRole.PRIMARY_FORM,
		);
		if (primaryForms.length) {
			return primaryForms;
		}
		return links.filter(
			(link) => link.isPrimary && link.role !== ERecordDmsLinkRole.ATTACHMENT,
		);
	}

	const summaryLinks = links.filter(
		(link) => link.role === ERecordDmsLinkRole.SUMMARY,
	);
	if (summaryLinks.length) {
		return summaryLinks;
	}

	return links.filter(
		(link) => link.isPrimary && link.role === ERecordDmsLinkRole.PRIMARY_FORM,
	);
}

/**
 * A letter bundle needs at least one attached request or summary form.
 */
export function hasBundledForm(
	links: Array<{ role: ERecordDmsLinkRole }>,
): boolean {
	return links.some(
		(link) =>
			link.role === ERecordDmsLinkRole.SUMMARY ||
			link.role === ERecordDmsLinkRole.PRIMARY_FORM,
	);
}

/**
 * Budget always merges into the summary form.
 */
export function filterLinksForBudgetMerge(
	links: TRequestFormStampTargetLink[],
	submissionMode: ERequestFormSubmissionMode | null | undefined,
	bundleMode?: ERequestFormBundleMode | null,
): TRequestFormStampTargetLink[] {
	if (isLetterBundleMode(bundleMode)) {
		const summaryLinks = links.filter(
			(link) => link.role === ERecordDmsLinkRole.SUMMARY,
		);
		if (summaryLinks.length) {
			return summaryLinks;
		}
		return links.filter(
			(link) => link.role === ERecordDmsLinkRole.PRIMARY_FORM,
		);
	}
	return filterLinksForWorkflowStamping(links, submissionMode, bundleMode);
}

/**
 * For with_letter / produce-summary: ensure the primary stampable form uses
 * role `summary`. Letter bundles keep roles as sent.
 */
export function normalizeDmsLinksForSubmissionMode<
	T extends {
		role: ERecordDmsLinkRole;
		isPrimary?: boolean;
	},
>(
	links: T[],
	submissionMode: ERequestFormSubmissionMode | null | undefined,
	bundleMode?: ERequestFormBundleMode | null,
): T[] {
	if (
		!links.length ||
		submissionMode === ERequestFormSubmissionMode.ATTACHMENT_ONLY ||
		isLetterBundleMode(bundleMode)
	) {
		return links;
	}

	if (links.some((link) => link.role === ERecordDmsLinkRole.SUMMARY)) {
		return links;
	}

	const primaryIndex = links.findIndex(
		(link) => link.isPrimary || link.role === ERecordDmsLinkRole.PRIMARY_FORM,
	);
	if (primaryIndex < 0) {
		return links;
	}

	return links.map((link, index) =>
		index === primaryIndex
			? { ...link, role: ERecordDmsLinkRole.SUMMARY, isPrimary: true }
			: link.role === ERecordDmsLinkRole.PRIMARY_FORM
				? { ...link, role: ERecordDmsLinkRole.ATTACHMENT, isPrimary: false }
				: link,
	);
}

export function pickBudgetTargetLink(
	links: TRequestFormStampTargetLink[],
	submissionMode: ERequestFormSubmissionMode | null | undefined,
	documentId?: string | null,
	bundleMode?: ERequestFormBundleMode | null,
): TRequestFormStampTargetLink | undefined {
	const candidates = filterLinksForBudgetMerge(
		links,
		submissionMode,
		bundleMode,
	);
	if (!candidates.length) {
		return undefined;
	}
	if (documentId) {
		return candidates.find((link) => link.documentId === documentId);
	}
	return candidates.find((link) => link.isPrimary) ?? candidates[0];
}
