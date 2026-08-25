import * as QRCode from "qrcode";

/**
 * Generates a QR code as a base64-encoded PNG image.
 * @param url - The URL to encode in the QR code.
 * @returns The data URL string (e.g., "data:image/png;base64,...")
 */
export async function generateQrBase64(url: string): Promise<string> {
	if (!url) throw new Error("URL is required");

	const qrDataUrl = await QRCode.toDataURL(url, {
		errorCorrectionLevel: "H", // High error correction
		type: "image/png",
		margin: 2,
		width: 200,
		color: {
			dark: "#000000", // QR modules (dots)
			light: "#0000", // Transparent background using alpha (RGBA shorthand)
		},
	});

	return qrDataUrl;
}
