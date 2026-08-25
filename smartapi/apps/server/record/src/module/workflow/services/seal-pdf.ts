import { Worker } from "node:worker_threads";
import { join } from "node:path";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { TMinioConfig } from "@/so/modules/minio/minio.config";
import { TSignatureWithName } from "@/so/utils/types/iam/record.type";

export type SealWorkerParams = {
	minioConfig: TMinioConfig;
	pdfFileInfos: { fileInfo: MinioFileOptions; id: string }[]; // multiple PDFs
	sealFileInfo?: MinioFileOptions; // one seal
	collaboratorSignatures?: TSignatureWithName[];
	x?: number;
	y?: number;
	width?: number;
	height?: number;
};

export type SealedPdfResult = {
	// buffer: Uint8Array<ArrayBufferLike>;
	fileInfo: MinioFileOptions;
	id: string;
};

export function sealMultipleMinioPdfsInWorker(
	data: SealWorkerParams,
): Promise<SealedPdfResult[]> {
	return new Promise((resolve, reject) => {
		console.log(
			`[SealPdf] Spawning worker thread for ${data.pdfFileInfos.length} PDF(s)`,
		);
		console.log(
			`[SealPdf] Seal file: ${data.sealFileInfo?.fileName ?? "none"}`,
		);
		console.log(
			`[SealPdf] Collaborator signatures: ${data.collaboratorSignatures?.length ?? 0}`,
		);
		console.log(
			`[SealPdf] PDF file names: ${data.pdfFileInfos.map((f) => f.fileInfo.fileName).join(", ")}`,
		);

		const worker = new Worker(join(__dirname, "./seal-pdf.worker.js"), {
			workerData: data,
		});

		worker.on("message", (result) => {
			if (result?.error) {
				console.error(`[SealPdf] Worker reported error: ${result.error}`);
				reject(new Error(result.error));
			} else {
				console.log(
					`[SealPdf] Worker finished — ${result.length} sealed PDF(s) received`,
				);
				resolve(
					result.map((item: SealedPdfResult) => {
						console.log(
							`[SealPdf] Sealed result: id=${item.id} fileName=${item.fileInfo?.fileName}`,
						);
						return {
							fileInfo: item.fileInfo,
							id: item.id,
						};
					}),
				);
			}
		});

		worker.on("error", (err) => {
			console.error(`[SealPdf] Worker thread error: ${err.message}`, err.stack);
			reject(err);
		});
		worker.on("exit", (code) => {
			if (code !== 0) {
				console.error(`[SealPdf] Worker exited with non-zero code: ${code}`);
				reject(new Error(`Seal worker stopped with exit code ${code}`));
			} else {
				console.log("[SealPdf] Worker thread exited cleanly");
			}
		});
	});
}
