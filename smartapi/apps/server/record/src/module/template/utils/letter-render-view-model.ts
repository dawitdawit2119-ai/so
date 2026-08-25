import { LetterLabelStyles } from "src/module/record/services/letter-labels";
import { LEGACY_REFERENCE_DATE_VALUE_STYLE_CODE } from "./canonical-letter-template-settings";
import { TemplateSettingKey } from "./template-setting-keys";
import {
	LetterRenderViewModel,
	LetterRenderViewModelInput,
	StyleRecord,
} from "./letter-render-view-model.types";
import {
	mergeListContainerStyle,
	splitListStyleForRender,
} from "./letter-list-style-utils";
import { splitReferenceStyleForRender } from "./letter-reference-style-utils";
import { splitSectionStyleForRender } from "./letter-section-style-utils";
import { buildHeaderFooterRenderConfig } from "./header-footer-block-style";
import { tryParseMarginSide } from "./page-margin-utils";
import {
	LETTER_SECTION_PARTIALS,
	LETTER_CLOSING_ASSET_PARTIALS,
	normalizeLetterLayoutConfig,
	resolveClosingAssetsReservedHeightPx,
	resolveLayoutForLanguage,
} from "./letter-layout-config";

function asStyle(value: unknown): StyleRecord {
	if (value != null && typeof value === "object" && !Array.isArray(value)) {
		return { ...(value as StyleRecord) };
	}
	return {};
}

function asFontLinks(value: unknown): string[] {
	if (Array.isArray(value)) {
		return value.filter((item): item is string => typeof item === "string");
	}
	return [];
}

function splitLabelStyles(labelStyles: LetterLabelStyles, key: string) {
	return splitSectionStyleForRender(
		asStyle(labelStyles[key as keyof LetterLabelStyles]),
	);
}

function splitSettingStyles(setting: Record<string, unknown>, code: string) {
	return splitSectionStyleForRender(asStyle(setting[code]));
}

function mergeStyles(...styles: StyleRecord[]): StyleRecord {
	return Object.assign({}, ...styles);
}

export function buildLetterRenderViewModel(
	input: LetterRenderViewModelInput,
): LetterRenderViewModel {
	const {
		setting: rawSetting,
		labelStyles,
		translate,
		translateAm,
		translateEn,
		pageMargin,
		preferredLanguage = "am",
	} = input;
	const setting = rawSetting ?? {};

	const fontLinks = asFontLinks(
		setting["letter-font"] ?? setting[TemplateSettingKey.LETTER_FONTS],
	);

	const referenceStyles = splitReferenceStyleForRender(
		setting[
			TemplateSettingKey.LETTER_REFERENCE_NUMBER_VALUE_STYLE
		] as StyleRecord,
	);
	const legacyDateStyles = splitReferenceStyleForRender(
		setting[LEGACY_REFERENCE_DATE_VALUE_STYLE_CODE] as StyleRecord,
	);
	const bodyContentStyle = asStyle(
		setting[TemplateSettingKey.LETTER_BODY_STYLE],
	);
	const subjectContainerSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_SUBJECT_STYLE,
	);
	const subjectValueSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_SUBJECT_VALUE_STYLE,
	);
	const headerConfig = buildHeaderFooterRenderConfig(
		asStyle(setting[TemplateSettingKey.LETTER_HEADER_STYLE]),
		"center top",
	);
	const footerConfig = buildHeaderFooterRenderConfig(
		asStyle(setting[TemplateSettingKey.LETTER_FOOTER_STYLE]),
		"left bottom",
	);

	const receiverList = splitListStyleForRender(
		setting[TemplateSettingKey.LETTER_LIST_STYLE] as StyleRecord,
	);
	const receiverPrefixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_PREFIX_STYLE,
	);
	const receiverSuffixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_SUFFIX_STYLE,
	);

	const ccList = splitListStyleForRender(
		setting[TemplateSettingKey.LETTER_CC_LIST_STYLE] as StyleRecord,
	);
	const ccPrefixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_CC_PREFIX_STYLE,
	);
	const ccSuffixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_CC_SUFFIX_STYLE,
	);
	const ccLabelSplit = splitLabelStyles(labelStyles, "cc");

	const fyrList = splitListStyleForRender(
		setting[
			TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE
		] as StyleRecord,
	);
	const fyrLabelSplit = splitLabelStyles(labelStyles, "for_your_reference");
	const fyrPrefixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_PREFIX_STYLE,
	);
	const fyrSuffixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_SUFFIX_STYLE,
	);

	const senderLineSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_SENDER_LINE_STYLE,
	);
	const senderSuffixSplit = splitSettingStyles(
		setting,
		TemplateSettingKey.LETTER_SENDER_SUFFIX_STYLE,
	);

	const footerBottomMargin =
		tryParseMarginSide(
			footerConfig.blockStyle["margin-bottom"] ??
				footerConfig.blockStyle.margin,
		) ?? 0;

	const layoutConfig = resolveLayoutForLanguage(
		normalizeLetterLayoutConfig(
			setting[TemplateSettingKey.LETTER_LAYOUT_CONFIG],
		),
		preferredLanguage === "en" ? "en" : "am",
	);

	return {
		page: { margin: pageMargin },
		layout: {
			...layoutConfig,
			contentWidth: "100%",
			contentPaddingLeft: "0",
			contentPaddingRight: "0",
			bottomSafePadding: `${Math.max(16, footerBottomMargin)}px`,
			closingAssetsReservedHeight:
				resolveClosingAssetsReservedHeightPx(layoutConfig),
			sectionPartials: LETTER_SECTION_PARTIALS,
			closingAssetPartials: LETTER_CLOSING_ASSET_PARTIALS,
		},
		typography: {
			contentStyle: bodyContentStyle,
			fontLinks,
		},
		header: {
			style: headerConfig.blockStyle,
			imageWidth: headerConfig.imageWidth,
			imageHeight: headerConfig.imageHeight,
			imageMaxHeight: headerConfig.imageMaxHeight,
			imageFit: headerConfig.imageFit,
			imagePosition: headerConfig.imagePosition,
		},
		footer: {
			style: footerConfig.blockStyle,
			imageWidth: footerConfig.imageWidth,
			imageHeight: footerConfig.imageHeight,
			imageMaxHeight: footerConfig.imageMaxHeight,
			imageFit: footerConfig.imageFit,
			imagePosition: footerConfig.imagePosition,
		},
		referenceNumber: {
			blockStyle: asStyle(referenceStyles.blockStyle),
			valueStyle: asStyle(referenceStyles.valueStyle),
			dateValueStyle: asStyle(
				Object.keys(legacyDateStyles.valueStyle).length > 0
					? legacyDateStyles.valueStyle
					: referenceStyles.valueStyle,
			),
		},
		subject: {
			containerStyle: {
				...subjectContainerSplit.containerStyle,
				...subjectValueSplit.containerStyle,
			},
			contentStyle: subjectValueSplit.contentStyle,
		},
		receivers: {
			prefixContainerStyle: receiverPrefixSplit.containerStyle,
			prefixContentStyle: receiverPrefixSplit.contentStyle,
			suffixContainerStyle: receiverSuffixSplit.containerStyle,
			suffixContentStyle: receiverSuffixSplit.contentStyle,
			listContainerStyle: mergeListContainerStyle(receiverList),
			lineStyle: asStyle(receiverList.lineStyle),
		},
		cc: {
			labelContainerStyle: ccLabelSplit.containerStyle,
			labelTextStyle: ccLabelSplit.contentStyle,
			prefixContainerStyle: ccPrefixSplit.containerStyle,
			prefixContentStyle: ccPrefixSplit.contentStyle,
			suffixContainerStyle: ccSuffixSplit.containerStyle,
			suffixContentStyle: ccSuffixSplit.contentStyle,
			listContainerStyle: mergeListContainerStyle(ccList),
			lineStyle: asStyle(ccList.lineStyle),
		},
		forYourReference: {
			labelContainerStyle: fyrLabelSplit.containerStyle,
			labelTextStyle: fyrLabelSplit.contentStyle,
			prefixContainerStyle: fyrPrefixSplit.containerStyle,
			prefixContentStyle: fyrPrefixSplit.contentStyle,
			suffixContainerStyle: fyrSuffixSplit.containerStyle,
			suffixContentStyle: fyrSuffixSplit.contentStyle,
			listContainerStyle: mergeListContainerStyle(fyrList),
			lineStyle: asStyle(fyrList.lineStyle),
		},
		sender: {
			lineStyle: mergeStyles(
				senderLineSplit.containerStyle,
				senderLineSplit.contentStyle,
			),
			suffixContainerStyle: senderSuffixSplit.containerStyle,
			suffixContentStyle: senderSuffixSplit.contentStyle,
		},
		sincerely: {
			amStyle: asStyle(
				setting[TemplateSettingKey.LETTER_SINCERELY_TEXT_STYLE_AM],
			),
			enStyle: asStyle(
				setting[TemplateSettingKey.LETTER_SINCERELY_TEXT_STYLE_EN],
			),
		},
		labels: {
			text: translate,
			textAm: translateAm,
			textEn: translateEn,
			styles: labelStyles,
		},
	};
}
