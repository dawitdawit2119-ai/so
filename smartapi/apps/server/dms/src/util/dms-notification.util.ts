import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import type { TNotification } from "@/so/modules/notification/notification.dto";
import type { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { DMS_NOTIFICATION_APP_KEY } from "./dms-notification.constants";

export function pickLocaleName(
	name?: LocaleValidationDto | null,
	fallback = "Untitled",
): { en: string; am: string } {
	const en = name?.en?.trim() || name?.am?.trim() || fallback;
	const am = name?.am?.trim() || name?.en?.trim() || fallback;
	return { en, am };
}

export function pickSharerName(sharer?: {
	name?: LocaleValidationDto;
	username?: string;
	email?: string;
}): { en: string; am: string } {
	if (sharer?.name) {
		return pickLocaleName(
			sharer.name,
			sharer.username ?? sharer.email ?? "Someone",
		);
	}
	const fallback = sharer?.username ?? sharer?.email ?? "Someone";
	return { en: fallback, am: fallback };
}

function roleLabel(role?: EDocumentCollaboratorRole): {
	en: string;
	am: string;
} {
	switch (role) {
		case EDocumentCollaboratorRole.EDITOR:
			return { en: "Editor", am: "አርታዒ" };
		case EDocumentCollaboratorRole.VIEWER:
			return { en: "Viewer", am: "ተመልካች" };
		default:
			return { en: "collaborator", am: "ተባባሪ" };
	}
}

export type ShareNotificationContext = {
	isFolder: boolean;
	itemName?: LocaleValidationDto | null;
	sharer: { name?: LocaleValidationDto; username?: string; email?: string };
	role?: EDocumentCollaboratorRole;
	unitName?: LocaleValidationDto | null;
};

export function buildCollaboratorShareNotifications(
	recipients: Array<{
		recipientId: string;
		role?: EDocumentCollaboratorRole;
	}>,
	scope: { documentId?: string; folderId?: string },
	context: ShareNotificationContext,
): TNotification[] {
	const item = pickLocaleName(
		context.itemName,
		context.isFolder ? "Folder" : "Document",
	);
	const sharer = pickSharerName(context.sharer);
	const itemId = scope.documentId ?? scope.folderId;
	const unit = context.unitName ? pickLocaleName(context.unitName) : null;

	return recipients.map(({ recipientId, role }) => {
		const roleLabels = roleLabel(role ?? context.role);
		const isFolder = context.isFolder;

		let subject: { en: string; am: string };
		let content: { en: string; am: string };

		if (unit) {
			subject = {
				en: isFolder
					? "Folder shared with your department"
					: "Document shared with your department",
				am: isFolder ? "ፎልደር ለዲፓርትመንትዎ ተጋርቷል" : "ሰነድ ለዲፓርትመንትዎ ተጋርቷል",
			};
			content = {
				en: `${sharer.en} shared "${item.en}" with ${unit.en} (${roleLabels.en} access).`,
				am: `${sharer.am} "${item.am}"ን ከ${unit.am} ጋር ተጋርቷል (${roleLabels.am})።`,
			};
		} else {
			subject = {
				en: isFolder
					? `${sharer.en} shared a folder with you`
					: `${sharer.en} shared a document with you`,
				am: isFolder ? `${sharer.am} ፎልደር አጋራዎት` : `${sharer.am} ሰነድ አጋራዎት`,
			};
			content = {
				en: isFolder
					? `${sharer.en} gave you ${roleLabels.en} access to the folder "${item.en}".`
					: `${sharer.en} gave you ${roleLabels.en} access to the document "${item.en}".`,
				am: isFolder
					? `${sharer.am} "${item.am}" ፎልደርን እንደ ${roleLabels.am} ተጋርቷል።`
					: `${sharer.am} "${item.am}" ሰነድን እንደ ${roleLabels.am} ተጋርቷል።`,
			};
		}

		return {
			recipientId,
			channel: ENotificationChannel.IN_APP,
			appKey: DMS_NOTIFICATION_APP_KEY,
			subject,
			content,
			itemId,
			itemType: isFolder ? "folder" : "document",
			metadata: {
				documentId: scope.documentId ?? null,
				folderId: scope.folderId ?? null,
				role: role ?? context.role ?? null,
				itemName: item,
				sharerName: sharer,
				unitName: unit,
			},
		};
	});
}
