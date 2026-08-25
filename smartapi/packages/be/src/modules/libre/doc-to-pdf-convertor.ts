import * as libre from "libreoffice-convert";
import * as ExcelJS from "exceljs";
import { promisify } from "node:util";
import { EBase64Type } from "../minio/minio.type";

const convertAsync = promisify(libre.convert);

const validExcelContentTypes = [
	EBase64Type.XLS,
	EBase64Type.XLSX,
	EBase64Type.APPLICATION_XLS,
	EBase64Type.APPLICATION_XLSX,
];

/**
 * Converts a document buffer to a PDF, forcing all sheets to start from A1
 */
export const bufferToPdf = async (
	inputBuffer: Buffer,
	fileType?: EBase64Type,
) => {
	let processingBuffer = inputBuffer;
	try {
		// Preprocess Excel files to reset view to A1 on all sheets
		if (fileType && validExcelContentTypes.includes(fileType)) {
			const workbook = new ExcelJS.Workbook();
			await workbook.xlsx.load(inputBuffer as any);

			// Iterate through all worksheets
			workbook.eachSheet((worksheet) => {
				// Reset the view: top-left cell = A1, active cell = A1
				worksheet.views = [
					{
						state: "normal",
						activeCell: "A1",
						showGridLines: true,
						showRowColHeaders: true,
						zoomScale: 100,
					},
				];
			});

			// Write the modified workbook back to a buffer
			processingBuffer = (await workbook.xlsx.writeBuffer()) as any;
		}

		// Build LibreOffice PDF export filter (same as before)
		let filter: string | undefined = undefined;
		if (fileType && validExcelContentTypes.includes(fileType)) {
			const pdfOptions = {
				AllSheets: { type: "boolean", value: "true" },
				SinglePageSheets: { type: "boolean", value: "true" },
				FullSpreadsheet: { type: "boolean", value: "true" },
				Quality: { type: "long", value: "100" },
				UseTaggedPDF: { type: "boolean", value: "true" },
			};
			filter = `calc_pdf_Export:${JSON.stringify(pdfOptions)}`;
		}

		return await convertAsync(processingBuffer, ".pdf", filter);
	} catch (err) {
		throw new Error(`Conversion failed: ${err.message}`);
	}
};
