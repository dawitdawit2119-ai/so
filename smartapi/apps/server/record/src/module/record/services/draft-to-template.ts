import { TRecordTemplateType } from "@/so/utils/types/iam/record.type";
import {
	ERecordReceiverType,
	ERecordType,
	ERecordCC,
} from "@/so/utils/enums/statuses/record-type.enum";
import { DraftRecordDto } from "../dtos/record-draft.dto";
import { Logger } from "@nestjs/common";
import { dedupeReceiverGroups } from "@/so/utils/dedupe-receiver-groups";

function receiverDtoToDisplayLine(r: {
	type: ERecordReceiverType;
	preferredLanguage: string;
	name?: string;
	unitId?: string;
}): string {
	if (r.type === ERecordReceiverType.NON_SMART) {
		return r.name ?? "";
	}
	return r?.name?.[r.preferredLanguage] ?? "";
}

export function draftToPdfTemplate(draft: DraftRecordDto): TRecordTemplateType {
	const c = draft.content;

	const receivers: {
		name: string;
		prefix?: string;
		suffix?: string;
		order?: number;
	}[] = [];

	if (draft.recordType === ERecordType.EXTERNAL && draft.receiverList?.length) {
		draft.receiverList.forEach((group, groupIndex) => {
			(group.receivers ?? []).forEach((receiver, itemIndex) => {
				const displayName = receiverDtoToDisplayLine({
					...receiver,
					preferredLanguage: draft.preferredLanguage,
				});
				if (displayName) {
					receivers.push({
						name: displayName,
						prefix: group.prefix,
						suffix: group.suffix,
						order: groupIndex * 1000 + itemIndex,
					});
				}
			});
		});
	} else {
		const toItems = (c.to ?? []).filter(Boolean);
		toItems.forEach((item, index) => {
			receivers.push({
				name: item,
				suffix: c.suffix,
				order: index,
			});
		});
	}

	type TReceiverGroup = {
		prefix?: string;
		suffix?: string;
		items: string[];
	};

	const groupedReceivers: TReceiverGroup[] = dedupeReceiverGroups(
		Object.values(
			receivers.reduce(
				(acc, r) => {
					const prefix = r.prefix ?? "";
					const suffix = r.suffix ?? "";
					const key = `${prefix}__${suffix}`;

					if (!acc[key]) {
						acc[key] = {
							prefix: r.prefix,
							suffix: r.suffix,
							items: [],
						};
					}

					acc[key].items.push(r.name);
					return acc;
				},
				{} as { [key: string]: TReceiverGroup },
			),
		)
			.map((gr) => ({
				...gr,
				items: gr.items.filter(Boolean),
			}))
			.filter((gr) => gr.items.length > 0)
			.sort((a, b) => {
				const aEmpty = !a.prefix && !a.suffix;
				const bEmpty = !b.prefix && !b.suffix;

				if (aEmpty && !bEmpty) return -1;
				if (!aEmpty && bEmpty) return 1;
				return 0;
			}),
	);

	const ccReceivers: {
		name: string;
		prefix?: string;
		suffix?: string;
		order?: number;
	}[] = [];

	let forYourRefReceivers: string[] = [];

	if (draft.content.ccList?.length) {
		draft.content.ccList.forEach((group, groupIndex) => {
			(group.receivers ?? []).forEach((receiver, itemIndex) => {
				if ((receiver as any)?.isForYourReference) {
					forYourRefReceivers.push(receiver.name);
				} else {
					ccReceivers.push({
						name: receiver.name,
						prefix: group.prefix,
						suffix:
							group.suffix !== "" ? group.suffix : (c.suffixCC ?? c.suffix),
						order: groupIndex * 1000 + itemIndex,
					});
				}
			});
		});
	} else {
		const ccItems = [...(c.internalCC ?? []), ...(c.externalCC ?? [])].filter(
			Boolean,
		);
		ccItems.forEach((item, index) => {
			ccReceivers.push({
				name: item,
				prefix: c.prefixCC,
				suffix: c.suffixCC,
				order: index,
			});
		});
	}

	const groupedCCReceivers: TReceiverGroup[] = dedupeReceiverGroups(
		Object.values(
			ccReceivers.reduce(
				(acc, r) => {
					const prefix = r.prefix ?? "";
					const suffix = r.suffix ?? "";
					const key = `${prefix}__${suffix}`;

					if (!acc[key]) {
						acc[key] = {
							prefix: r.prefix,
							suffix: r.suffix !== "" ? r.suffix : (c.suffixCC ?? c.suffix),
							items: [],
						};
					}

					acc[key].items.push(r.name);
					return acc;
				},
				{} as { [key: string]: TReceiverGroup },
			),
		)
			.map((gr) => ({
				...gr,
				items: gr.items.filter(Boolean),
			}))
			.filter((gr) => gr.items.length > 0)
			.sort((a, b) => {
				const aEmpty = !a.prefix && !a.suffix;
				const bEmpty = !b.prefix && !b.suffix;

				if (aEmpty && !bEmpty) return -1;
				if (!aEmpty && bEmpty) return 1;
				return 0;
			}),
	);

	const forYourReferenceReceivers: {
		name: string;
		prefix?: string;
		suffix?: string;
		order?: number;
		groupOrder?: number;
	}[] = [];

	if (draft.forYourReferenceList?.length) {
		draft.forYourReferenceList.forEach((group, groupIndex) => {
			(group.receivers ?? []).forEach((receiver, itemIndex) => {
				const displayName = receiverDtoToDisplayLine({
					...receiver,
					preferredLanguage: draft.preferredLanguage,
				});
				if (displayName) {
					forYourReferenceReceivers.push({
						name: displayName,
						prefix: group.prefix,
						suffix: group.suffix,
						groupOrder: groupIndex,
						order: itemIndex,
					});
				}
			});
		});
	}

	const groupedForYourReferenceReceivers: TReceiverGroup[] =
		dedupeReceiverGroups(
			Object.values(
				forYourReferenceReceivers.reduce(
					(acc, r) => {
						const prefix = r.prefix ?? "";
						const suffix = r.suffix ?? "";
						const key = `${r.groupOrder ?? "null"}__${prefix}__${suffix}`;

						if (!acc[key]) {
							acc[key] = {
								prefix: r.prefix,
								suffix: r.suffix,
								items: [],
								groupOrder: r.groupOrder,
							};
						}

						acc[key].items.push(r.name);
						return acc;
					},
					{} as {
						[key: string]: TReceiverGroup & { groupOrder?: number };
					},
				),
			)
				.map((gr) => ({
					...gr,
					items: gr.items.filter(Boolean),
				}))
				.filter((gr) => gr.items.length > 0)
				.sort(
					(a, b) =>
						((a as { groupOrder?: number }).groupOrder ?? 0) -
						((b as { groupOrder?: number }).groupOrder ?? 0),
				),
		);

	let groupedForYourReferenceReceiversResolved =
		groupedForYourReferenceReceivers;
	if (
		!groupedForYourReferenceReceiversResolved.length &&
		forYourRefReceivers.length
	) {
		groupedForYourReferenceReceiversResolved = dedupeReceiverGroups([
			{ items: forYourRefReceivers.filter(Boolean) },
		]);
	}

	const finalGroupedReceivers = draft.isForAll
		? [
				{
					prefix: undefined,
					suffix: undefined,
					items: [
						draft.preferredLanguage === "am"
							? "ለሚመለከተው ሁሉ"
							: "To whom it may concern",
					],
				},
			]
		: groupedReceivers;

	const resp = {
		referenceNumber: draft.referenceNumber ?? "",
		preferredLanguage: draft.preferredLanguage,
		groupedReceivers: finalGroupedReceivers,
		groupedCCReceivers,
		groupedForYourReferenceReceivers: groupedForYourReferenceReceiversResolved,
		content: {
			date: c.date,
			subject: c.subject,
			body: c.body,
			internalCC: [],
			forYourReferenceCC: [],
			externalCC: [],
			sincerelyText: c.sincerelyText,
			to: c.to ?? [],
			from: c.from ?? [],
			seal: c.seal,
			attachmentSeal: undefined,
			suffix: c.suffix,
			prefix: c.prefix,
			prefixCC: c.prefixCC,
			suffixCC: c.suffixCC,
			signatures: c.signatures ?? [],
			stamps: c.stamps ?? [],
			isWithDelegateSignature: c.isWithDelegateSignature ?? false,
			delegatorName: c.delegatorName,
			attachments: [],
			recordTags: c.recordTags ?? [],
		},
		collaborators: draft.collaborators ?? [],
		collaboratorSignatures: [],
		stamps: draft.stamps ?? [],
		header: draft.header,
		footer: draft.footer,
		seal: draft.seal,
		attachmentSeal: undefined,
		recordType: draft.recordType,
		isUrgent: false,
		unitId: draft.unitId,
		isWithTeamSignature: false,
		unit: {
			id: draft.unitId,
			attachSignatureOnAttachment: false,
		},
		layoutOverrides: draft.layoutOverrides ?? null,
		layoutSnapshot: null,
	};

	return resp;
}
