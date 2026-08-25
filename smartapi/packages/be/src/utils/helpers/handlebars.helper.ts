import * as Handlebars from "handlebars";
import * as helpers from "handlebars-helpers";
import styleToCss from "style-object-to-css-string";
import { LocaleValidationDto } from "../dtos/locale-validation.dto";
import {
	isCssLengthProperty,
	normalizeCssLengthValue,
	normalizeStyleObjectForRender,
} from "./css-length-utils";

export function registerHandlebarsHelpers(): void {
	helpers();

	Handlebars.registerHelper(
		"monthValue",
		(months: Record<number, number>, month: number) => {
			if (!months) return "";
			return months[month]?.toFixed(2) ?? "";
		},
	);

	Handlebars.registerHelper("quarterTotal", (months, start) => {
		let total = 0;
		for (let i = start; i < start + 3; i++) {
			total += Number(months?.[i] ?? 0);
		}
		return total.toFixed(2) || "";
	});

	Handlebars.registerHelper("yearTotal", (months) => {
		let total = 0;
		for (let i = 1; i <= 12; i++) {
			total += Number(months?.[i] ?? 0);
		}
		return total.toFixed(2) || "";
	});

	Handlebars.registerHelper(
		"applyLocale",
		(text: LocaleValidationDto, locale = "am") => text[locale],
	);

	Handlebars.registerHelper(
		"applyEnumLocale",
		(
			value: string,
			enumObject: Record<string, LocaleValidationDto>,
			locale = "am",
		) => enumObject[value][locale],
	);

	Handlebars.registerHelper("last", (options) => options[options.length - 1]);
	Handlebars.registerHelper("first", (options) => options[0]);

	Handlebars.registerHelper("splitOnTilde", (text: unknown) => {
		if (text == null || text === "") return [];
		return String(text)
			.split("~")
			.map((part) => part.trim())
			.filter((part) => part.length > 0);
	});

	const formatCssValue = (key: string, value: unknown): string => {
		if (isCssLengthProperty(key)) {
			const normalized = normalizeCssLengthValue(value);
			return String(normalized);
		}
		if (typeof value === "number" && Number.isFinite(value)) {
			return String(value);
		}
		return String(value);
	};

	Handlebars.registerHelper("style", (styleObj, options) => {
		try {
			const resources = options.data.root.resources;
			if (styleObj === null || styleObj === undefined) return "";
			const normalized = normalizeStyleObjectForRender(
				styleObj as Record<string, unknown>,
			);
			return Object.entries(normalized)
				.filter(([, v]) => v !== null && v !== undefined)
				.map(([k, v]) => {
					// Check if value contains url(...)
					if (typeof v === "string" && v.includes("url(")) {
						const newValue = v.replace(
							/url\(['"]?([^)'"]+)['"]?\)/g,
							(match, uuid) => {
								if (resources?.[uuid]?.presigned) {
									return `url('${resources[uuid].presigned}')`;
								}
								return match;
							},
						);
						return `${k}:${newValue}`;
					}
					return `${k}:${formatCssValue(k, v)}`;
				})
				.join("; ");
		} catch (error) {
			console.log(error);
			return "";
		}
	});

	Handlebars.registerHelper("letterLabelStyle", (key: string, options) => {
		try {
			const labelStyles = options.data.root.labelStyles as
				| Record<string, Record<string, string>>
				| undefined;
			const styleObj = labelStyles?.[key];
			if (!styleObj) return "";
			return Object.entries(styleObj)
				.filter(([, v]) => v != null && v !== "")
				.map(([k, v]) => `${k}:${v}`)
				.join("; ");
		} catch (error) {
			console.log(error);
			return "";
		}
	});
}
