import { PDFDocument } from "pdf-lib";

// The template renders an inline seal beside the signatures wherever those
// land in the PDF. For multi-page records we want the first and the last page
// to also show a seal, but never duplicate the inline seal. Pass
// `inlineSealPageIndex` to skip the page where the inline seal already lives.
export const addSealAndQrToPagesExceptLast = async (
	pdfBuffer: Uint8Array,
	sealBase64: string,
	inlineSealPageIndex?: number | null,
): Promise<Uint8Array> => {
	const pdfDoc = await PDFDocument.load(pdfBuffer);
	const totalPages = pdfDoc.getPageCount();

	if (totalPages > 1) {
		const sealImage = await pdfDoc.embedPng(sealBase64);
		for (let i = 0; i < totalPages; i++) {
			// Skip the page that already has the inline seal beside the signatures
			if (i === inlineSealPageIndex) continue;
			const page = pdfDoc.getPage(i);
			const { width } = page.getSize();
			page.drawImage(sealImage, {
				x: width - 120,
				y: 100,
				width: 105,
				height: 105,
			});
		}
	}

	return await pdfDoc.save();
};
