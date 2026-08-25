import { DocumentCollaboratorUnit } from "@/so/entities/dms/document/document-collaborator-unit.entity";
import { EDocumentShareScope } from "@/so/modules/only-office/only-office.type";

/**
 * Rows created before share_scope existed, or unit shares where migration 178050
 * defaulted share_scope to "department" with a null parent_unit_id.
 */
export function isLegacyUnitGroupShare(
	share: DocumentCollaboratorUnit,
): boolean {
	return (
		share.shareScope === EDocumentShareScope.UNIT ||
		(share.shareScope === EDocumentShareScope.DEPARTMENT && !share.parentUnitId)
	);
}

export function isDepartmentGroupShare(
	share: DocumentCollaboratorUnit,
): boolean {
	return (
		share.shareScope === EDocumentShareScope.DEPARTMENT && !!share.parentUnitId
	);
}

export function isExactPositionGroupShare(
	share: DocumentCollaboratorUnit,
): boolean {
	return (
		share.shareScope === EDocumentShareScope.POSITION && !!share.parentUnitId
	);
}

/** Alias kept for readability at call sites. */
export const isPositionTypeGroupShare = isExactPositionGroupShare;

/** IAM organization unit id for unit / legacy unit shares. */
export function getOrganizationUnitId(
	share: DocumentCollaboratorUnit,
): string | undefined {
	return isLegacyUnitGroupShare(share) ? share.unitId : undefined;
}

/** IAM position id for department subtree shares. */
export function getDepartmentPositionId(
	share: DocumentCollaboratorUnit,
): string | undefined {
	if (!isDepartmentGroupShare(share)) {
		return undefined;
	}
	return share.parentUnitId ?? share.unitId;
}

/** IAM position type id for position-type shares (stored in parent_unit_id). */
export function getPositionShareId(
	share: DocumentCollaboratorUnit,
): string | undefined {
	if (!isExactPositionGroupShare(share)) {
		return undefined;
	}
	return share.parentUnitId ?? share.unitId;
}

/** Alias kept for readability at call sites. */
export const getPositionTypeShareId = getPositionShareId;

/** unit_id written for position-type shares (FK-safe IAM unit id). */
export function getPositionTypeShareUnitId(
	positionType: { unitId?: string },
	fallbackUnitId: string,
): string {
	return positionType.unitId ?? fallbackUnitId;
}

/** unit_id written for department shares (FK-safe IAM unit id). */
export function getDepartmentShareUnitId(position: {
	id: string;
	unitId: string;
}): string {
	return position.unitId;
}
