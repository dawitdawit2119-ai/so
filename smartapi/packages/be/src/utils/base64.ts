/**
 * Encodes text/object to a Base64 string.
 */
export const encodeToBase64 = (data: any): string => {
	const str = typeof data === "string" ? data : JSON.stringify(data);
	return Buffer.from(str, "utf-8").toString("base64");
};

/**
 * Decodes a Base64 string back to a JSON object.
 */
export const decodeFromBase64 = (base64: string): any => {
	const decodedString = Buffer.from(base64, "base64").toString("utf-8");
	try {
		return JSON.parse(decodedString);
	} catch (e) {
		return decodedString; // Return as string if not valid JSON
	}
};
