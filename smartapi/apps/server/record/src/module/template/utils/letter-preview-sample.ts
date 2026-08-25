import {
	EPReferredLanguage,
	ERecordReceiverType,
	ERecordType,
} from "@/so/utils/enums/statuses/record-type.enum";
import { DraftRecordDto } from "src/module/record/dtos/record-draft.dto";
import { draftToPdfTemplate } from "src/module/record/services/draft-to-template";
import { TRecordTemplateType } from "@/so/utils/types/iam/record.type";

function previewDate(language: "am" | "en"): string {
	if (language === "am") {
		return "ሰኔ 22 ቀን 2018 ዓ.ም.";
	}
	return "June 29, 2026";
}

function amharicSample(unitId: string): DraftRecordDto {
	return {
		unitId,
		preferredLanguage: "am",
		recordType: ERecordType.EXTERNAL,
		referenceNumber: "ቁጥር ሰሚ/001/2018",
		receiverList: [
			{
				prefix: "የኢትዮጵያ ፌዴራላዊ ዲሞክራሲያዊ ሪፐብሊክ~ፌዴራል ጽ/ቤት~አዲስ አበባ",
				suffix: "",
				receivers: [
					{
						type: ERecordReceiverType.NON_SMART,
						name: "የሰው ሀብት ሚኒስትር",
					},
					{
						type: ERecordReceiverType.NON_SMART,
						name: "የፋይናንስ ሚኒስትር",
					},
				],
			},
		],
		content: {
			isWithDelegateSignature: false,
			date: previewDate("am"),
			subject: "የደብዳቤ ቅጽ ቅንብር ሙከራ",
			body: [
				"<p>አክብሮት ያለው ስም እንዲጠሩ ይፈልጋሉ።</p>",
				"<p>ይህ ደብዳቤ የደብዳቤ ቅጽ (ቴምፕሌት) ቅንብሮችን ከመጨረሻው የህትመት ገጽ ጋር ለማየት የቀረበ የሙከራ ሰነድ ነው። ቁጥር፣ ቀን፣ ተቀባዮች፣ ጉዳዩ፣ ዋናው ይዘት፣ የመጨረሻ ሰላምታ፣ ፊርማ፣ ማህተም እና ግልባጭ ክፍሎች በዚህ ቅጽ ላይ እንዴት እንደሚታዩ ያሳያል።</p>",
				"<p>በተጨማሪም የተቋሙ ስም፣ አድራሻ እና የግልባጭ ዝርዝር በቅጽዎ ላይ እንዲታዩ የሚያስችሉ ቅንብሮችን መለወጥ እና ከዚያ በኋላ ለህትመት ማተም ይችላሉ። ለማንኛውም ጥያቄ ወይም አስተያየት በአገልግሎት ሰሌዳችን ያግኙን።</p>",
			].join(""),
			sincerelyText: "ከሰላምታ ጋር",
			to: [],
			from: [],
			internalCC: [],
			externalCC: [],
			recordTags: [],
			ccList: [
				{
					prefix: "የኢትዮጵያ ፌዴራላዊ ዲሞክራሲያዊ ሪፐብሊክ",
					suffix: "",
					receivers: [
						{
							type: ERecordReceiverType.NON_SMART,
							name: "የመረጃ አቅራቢያ ሚኒስትር",
						},
						{
							type: ERecordReceiverType.NON_SMART,
							name: "የእቅድ እና ልማት ኮሚሽን",
						},
					],
				},
			],
		},
		forYourReferenceList: [
			{
				prefix: "",
				suffix: "",
				receivers: [
					{
						type: ERecordReceiverType.NON_SMART,
						name: "የቴክኖሎጂ ኤጀንሲ",
					},
					{
						type: ERecordReceiverType.NON_SMART,
						name: "የመንግስት ኮሚዩኒኬሽን አገልግሎት",
					},
				],
			},
		],
		collaborators: [],
	} as DraftRecordDto;
}

function englishSample(unitId: string): DraftRecordDto {
	return {
		unitId,
		preferredLanguage: "en",
		recordType: ERecordType.EXTERNAL,
		referenceNumber: "REF-HRM/001/2026",
		receiverList: [
			{
				prefix:
					"Federal Democratic Republic of Ethiopia~Office of the Prime Minister~Addis Ababa",
				suffix: "",
				receivers: [
					{
						type: ERecordReceiverType.NON_SMART,
						name: "Minister of Human Resources",
					},
					{
						type: ERecordReceiverType.NON_SMART,
						name: "Minister of Finance",
					},
				],
			},
		],
		content: {
			isWithDelegateSignature: false,
			date: previewDate("en"),
			subject: "Letter Template Configuration Preview",
			body: [
				"<p>Dear Sir/Madam,</p>",
				"<p>This document is a sample letter generated to preview how your organization's template settings will appear on the final printed page. It includes the reference number, date, addressees, subject, body, closing, signature, seal, carbon copy, and for-your-reference sections in the standard official letter order.</p>",
				"<p>You may adjust fonts, margins, label text, and section styles in the template editor, then regenerate this preview before publishing the configuration for live records.</p>",
			].join(""),
			sincerelyText: "Yours sincerely,",
			to: [],
			from: [],
			internalCC: [],
			externalCC: [],
			recordTags: [],
			ccList: [
				{
					prefix: "Federal Democratic Republic of Ethiopia",
					suffix: "",
					receivers: [
						{
							type: ERecordReceiverType.NON_SMART,
							name: "Minister of Innovation and Technology",
						},
						{
							type: ERecordReceiverType.NON_SMART,
							name: "Planning and Development Commission",
						},
					],
				},
			],
		},
		forYourReferenceList: [
			{
				prefix: "",
				suffix: "",
				receivers: [
					{
						type: ERecordReceiverType.NON_SMART,
						name: "Technology Agency",
					},
				],
			},
		],
		collaborators: [],
	} as DraftRecordDto;
}

export function getDefaultLetterPreviewDraft(
	unitId: string,
	preferredLanguage: EPReferredLanguage = EPReferredLanguage.AM,
): DraftRecordDto {
	return preferredLanguage === "en"
		? englishSample(unitId)
		: amharicSample(unitId);
}

function hasLetterContent(record?: Partial<DraftRecordDto>): boolean {
	const content = record?.content;
	if (!content) return false;
	return Boolean(
		content.subject?.trim() ||
			content.body?.trim() ||
			content.sincerelyText?.trim() ||
			(content.to?.length ?? 0) > 0 ||
			(record?.receiverList?.length ?? 0) > 0 ||
			(content.internalCC?.length ?? 0) > 0 ||
			(content.externalCC?.length ?? 0) > 0 ||
			(content.ccList?.length ?? 0) > 0 ||
			(record?.forYourReferenceList?.length ?? 0) > 0,
	);
}

function mergePreviewDraft(
	unitId: string,
	record?: Partial<DraftRecordDto>,
): DraftRecordDto {
	const language = record?.preferredLanguage ?? EPReferredLanguage.AM;
	const defaults = getDefaultLetterPreviewDraft(unitId, language);

	if (!record || !hasLetterContent(record)) {
		return {
			...defaults,
			...record,
			unitId: record?.unitId ?? unitId,
			preferredLanguage: language,
			content: {
				...defaults.content,
				...record?.content,
			},
			receiverList: record?.receiverList?.length
				? record.receiverList
				: defaults.receiverList,
			forYourReferenceList: record?.forYourReferenceList?.length
				? record.forYourReferenceList
				: defaults.forYourReferenceList,
		};
	}

	return {
		...defaults,
		...record,
		unitId: record.unitId ?? unitId,
		content: {
			...defaults.content,
			...record.content,
		},
		receiverList: record.receiverList ?? defaults.receiverList,
		forYourReferenceList:
			record.forYourReferenceList ?? defaults.forYourReferenceList,
	};
}

export function resolveLetterPreviewTemplate(
	unitId: string,
	record?: Partial<DraftRecordDto>,
): TRecordTemplateType {
	const draft = mergePreviewDraft(unitId, record);
	return draftToPdfTemplate(draft);
}

export const letterPreviewSignerName = {
	am: "አቶ ተመሳሳይ አለማየሁ",
	en: "Mr. Sample Signatory",
} as const;
