import { PageMargin } from "src/module/record/services/resolve-template-settings";
import {
	LetterLabelStyles,
	LetterLabels,
} from "src/module/record/services/letter-labels";
import {
	LetterLayoutConfig,
	LetterLayoutSectionKey,
} from "./letter-layout-config";

export type StyleRecord = Record<string, unknown>;

export type LetterScopedStyles = {
	containerStyle: StyleRecord;
	contentStyle: StyleRecord;
};

export type LetterReceiverSectionStyles = {
	prefixContainerStyle: StyleRecord;
	prefixContentStyle: StyleRecord;
	suffixContainerStyle: StyleRecord;
	suffixContentStyle: StyleRecord;
	listContainerStyle: StyleRecord;
	lineStyle: StyleRecord;
};

export type LetterCcSectionStyles = {
	labelContainerStyle: StyleRecord;
	labelTextStyle: StyleRecord;
	prefixContainerStyle: StyleRecord;
	prefixContentStyle: StyleRecord;
	suffixContainerStyle: StyleRecord;
	suffixContentStyle: StyleRecord;
	listContainerStyle: StyleRecord;
	lineStyle: StyleRecord;
};

export type LetterForYourReferenceSectionStyles = {
	labelContainerStyle: StyleRecord;
	labelTextStyle: StyleRecord;
	prefixContainerStyle: StyleRecord;
	prefixContentStyle: StyleRecord;
	suffixContainerStyle: StyleRecord;
	suffixContentStyle: StyleRecord;
	listContainerStyle: StyleRecord;
	lineStyle: StyleRecord;
};

export type LetterSenderSectionStyles = {
	lineStyle: StyleRecord;
	suffixContainerStyle: StyleRecord;
	suffixContentStyle: StyleRecord;
};

export type LetterRenderViewModel = {
	page: {
		margin: PageMargin;
	};
	layout: LetterLayoutConfig & {
		contentWidth: string;
		contentPaddingLeft: string;
		contentPaddingRight: string;
		bottomSafePadding: string;
		closingAssetsReservedHeight: string;
		sectionPartials: Record<LetterLayoutSectionKey, string>;
		closingAssetPartials: Record<string, string>;
	};
	typography: {
		/** Letter body HTML only (content under subject). */
		contentStyle: StyleRecord;
		fontLinks: string[];
	};
	header: {
		style: StyleRecord;
		imageWidth: string;
		imageHeight: string;
		imageMaxHeight: string;
		imageFit: string | null;
		imagePosition: string;
	};
	footer: {
		style: StyleRecord;
		imageWidth: string;
		imageHeight: string;
		imageMaxHeight: string;
		imageFit: string | null;
		imagePosition: string;
	};
	referenceNumber: {
		blockStyle: StyleRecord;
		valueStyle: StyleRecord;
		dateValueStyle: StyleRecord;
	};
	subject: {
		containerStyle: StyleRecord;
		contentStyle: StyleRecord;
	};
	receivers: LetterReceiverSectionStyles;
	cc: LetterCcSectionStyles;
	forYourReference: LetterForYourReferenceSectionStyles;
	sender: LetterSenderSectionStyles;
	sincerely: {
		amStyle: StyleRecord;
		enStyle: StyleRecord;
	};
	labels: {
		text: LetterLabels;
		textAm: LetterLabels;
		textEn: LetterLabels;
		styles: LetterLabelStyles;
	};
};

export type LetterRenderViewModelInput = {
	setting: Record<string, unknown>;
	labelStyles: LetterLabelStyles;
	translate: LetterLabels;
	translateAm: LetterLabels;
	translateEn: LetterLabels;
	pageMargin: PageMargin;
	preferredLanguage?: "am" | "en";
};
