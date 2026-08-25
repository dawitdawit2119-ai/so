import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";

export type SharedItemPermissions = {
	myRole: EDocumentCollaboratorRole;
	canDownload: boolean;
	canEdit: boolean;
	canShare: boolean;
};

/** Derive UI action flags from the effective collaborator row on a shared item. */
export function deriveSharedItemPermissions(
	role: string | null | undefined,
	canDownload: boolean | null | undefined,
): SharedItemPermissions {
	const myRole =
		role === EDocumentCollaboratorRole.OWNER ||
		role === EDocumentCollaboratorRole.EDITOR ||
		role === EDocumentCollaboratorRole.VIEWER
			? role
			: EDocumentCollaboratorRole.VIEWER;

	return {
		myRole,
		canDownload: canDownload !== false,
		canEdit:
			myRole === EDocumentCollaboratorRole.OWNER ||
			myRole === EDocumentCollaboratorRole.EDITOR,
		// Only the item owner can manage sharing (see validateDocumentOwnership).
		canShare: false,
	};
}
