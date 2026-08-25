import { join } from "node:path";
import { Worker } from "node:worker_threads";
import { EBase64Type, MinioFileOptions } from "@/so/modules/minio/minio.type";

export type TPdfPlaceholderStamp = {
	placeholder: string;
	text?: string;
	signature?: { bytes: Buffer; fileInfo: MinioFileOptions };
	teeter?: { bytes: Buffer; fileInfo: MinioFileOptions };
};

type TWorkerInput = {
	source: Buffer;
	contentType: EBase64Type;
	stamps: TPdfPlaceholderStamp[];
};

/**
 * Isolates LibreOffice conversion, Poppler text-layout extraction, and PDF
 * composition from the request-handling event loop. The caller still awaits
 * the result because the stamped DMS version is part of the workflow action.
 */
export function stampPdfPlaceholdersInWorker(
	input: TWorkerInput,
): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		const worker = new Worker(
			join(__dirname, "./workflow-pdf-stamp.worker.js"),
			{
				workerData: input,
			},
		);
		let settled = false;
		const finish = (callback: () => void) => {
			if (settled) return;
			settled = true;
			callback();
		};
		const timeout = setTimeout(() => {
			void worker.terminate();
			finish(() => reject(new Error("workflow_pdf_stamp_timeout")));
		}, 120_000);

		worker.on("message", (result: { pdf?: Uint8Array; error?: string }) => {
			clearTimeout(timeout);
			if (result.error) {
				finish(() => reject(new Error(result.error)));
				return;
			}
			if (!result.pdf) {
				finish(() => reject(new Error("workflow_pdf_stamp_missing_output")));
				return;
			}
			finish(() => resolve(Buffer.from(result.pdf)));
		});
		worker.on("error", (error) => {
			clearTimeout(timeout);
			finish(() => reject(error));
		});
		worker.on("exit", (code) => {
			clearTimeout(timeout);
			if (code !== 0) {
				finish(() =>
					reject(new Error(`workflow_pdf_stamp_worker_exit_${code}`)),
				);
			}
		});
	});
}
