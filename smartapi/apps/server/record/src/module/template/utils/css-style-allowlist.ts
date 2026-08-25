/** CSS properties allowed for css-style and resource template setting values. */
export const CSS_STYLE_ALLOWLIST = [
	"align-items",
	"align-self",
	"background",
	"background-color",
	"border",
	"border-bottom",
	"border-color",
	"border-top",
	"border-width",
	"box-sizing",
	"color",
	"display",
	"flex-direction",
	"font-family",
	"font-size",
	"font-style",
	"font-weight",
	"height",
	"justify-content",
	"letter-spacing",
	"line-height",
	"list-style",
	"list-style-image",
	"list-style-position",
	"list-style-type",
	"margin",
	"margin-bottom",
	"margin-left",
	"margin-right",
	"margin-top",
	"max-width",
	"min-height",
	"min-width",
	"overflow-wrap",
	"padding",
	"padding-bottom",
	"padding-left",
	"padding-right",
	"padding-top",
	"text-align",
	"text-decoration",
	"text-indent",
	"text-justify",
	"text-transform",
	"white-space",
	"width",
	"word-break",
	"word-wrap",
] as const;

export const LIST_STYLE_PROPERTIES = [
	"list-style",
	"list-style-type",
	"list-style-image",
	"list-style-position",
] as const;

export const PAGE_MARGIN_FIELDS = ["top", "left", "right", "bottom"] as const;

export function isAllowedCssProperty(key: string): boolean {
	return (CSS_STYLE_ALLOWLIST as readonly string[]).includes(key);
}
