import { fileTypeFromBuffer } from "file-type";
import * as textract from "textract";

export const extractContentFromBuffer = async (
	buffer: Buffer,
): Promise<string> => {
	const detected = await fileTypeFromBuffer(buffer);

	const content = await extractText(detected.mime, buffer);
	//
	return content;
};

function extractText(mime, buffer): Promise<string> {
	return new Promise((resolve, reject) => {
		textract.fromBufferWithMime(mime, buffer, (err, text) => {
			if (err) return reject(err);
			resolve(text);
		});
	});
}
