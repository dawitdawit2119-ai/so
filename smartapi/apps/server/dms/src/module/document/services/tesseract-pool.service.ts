import type { OcrLanguage } from "@/so/entities/dms/document/document-version.entity";
import {
	Injectable,
	Logger,
	OnModuleDestroy,
	OnModuleInit,
} from "@nestjs/common";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { OEM, PSM, Worker, createWorker } from "tesseract.js";

export type { OcrLanguage };

const POOL_SIZE = Math.max(
	1,
	Number.parseInt(process.env.OCR_POOL_SIZE ?? "3", 10),
);
const TASK_TIMEOUT_MS = 120_000;
const INIT_RETRIES = 3;
const TESSDATA_PATH = process.env.OCR_TESSDATA_PATH ?? "/usr/share/tessdata";

export interface OcrWord {
	text: string;
	confidence: number;
	bbox: { x0: number; y0: number; x1: number; y1: number };
}

export interface OcrPageResult {
	text: string;
	words: OcrWord[];
}

interface PendingTask {
	imagePath: string;
	resolve: (result: OcrPageResult) => void;
	reject: (err: Error) => void;
}

interface PoolWorker {
	worker: Worker | null;
	busy: boolean;
	initializing: boolean;
}

interface LangPool {
	lang: OcrLanguage;
	/** Raw language codes passed to Tesseract.js createWorker(). */
	tesseractLangs: string[];
	workers: PoolWorker[];
	queue: PendingTask[];
}

@Injectable()
export class TesseractPoolService implements OnModuleInit, OnModuleDestroy {
	private readonly logger = new Logger(TesseractPoolService.name);
	private readonly pools: Map<OcrLanguage, LangPool>;
	private shuttingDown = false;

	constructor() {
		// Split POOL_SIZE across the three language pools.
		// With the default of 3: 1 worker per language.
		const perLang = Math.max(1, Math.floor(POOL_SIZE / 3));
		const combinedSize = Math.max(1, POOL_SIZE - 2 * perLang);

		this.pools = new Map([
			[
				"eng",
				{
					lang: "eng",
					tesseractLangs: ["eng"],
					workers: Array.from({ length: perLang }, () => ({
						worker: null,
						busy: false,
						initializing: true,
					})),
					queue: [],
				},
			],
			[
				"amh",
				{
					lang: "amh",
					tesseractLangs: ["amh"],
					workers: Array.from({ length: perLang }, () => ({
						worker: null,
						busy: false,
						initializing: true,
					})),
					queue: [],
				},
			],
			[
				"eng+amh",
				{
					lang: "eng+amh",
					tesseractLangs: ["eng", "amh"],
					workers: Array.from({ length: combinedSize }, () => ({
						worker: null,
						busy: false,
						initializing: true,
					})),
					queue: [],
				},
			],
		]);
	}

	onModuleInit(): void {
		// Do not block HTTP startup — worker init can take minutes or hang in containers.
		void this.initializePools();
	}

	private async initializePools(): Promise<void> {
		const initPromises: Promise<void>[] = [];
		for (const pool of this.pools.values()) {
			pool.workers.forEach((_, idx) => {
				initPromises.push(this.initWorker(pool, idx));
			});
		}
		await Promise.all(initPromises);
		const readyWorkers = [...this.pools.values()].reduce(
			(total, pool) =>
				total + pool.workers.filter((worker) => worker.worker !== null).length,
			0,
		);
		this.logger.log(
			`Tesseract pool ready: ${readyWorkers}/${POOL_SIZE} worker(s) active across 3 language pools`,
		);
	}

	async onModuleDestroy(): Promise<void> {
		this.shuttingDown = true;
		for (const pool of this.pools.values()) {
			for (const task of pool.queue.splice(0)) {
				task.reject(new Error("OCR service is shutting down"));
			}
			await Promise.allSettled(
				pool.workers.map(async (pw) => {
					if (pw.worker) {
						await pw.worker.terminate().catch(() => {});
						pw.worker = null;
					}
				}),
			);
		}
		this.logger.log("Tesseract pool terminated");
	}

	/** Returns only the extracted text. Used by the background document-version queue. */
	recognize(imagePath: string, lang: OcrLanguage = "eng+amh"): Promise<string> {
		return this.recognizeFull(imagePath, lang).then((r) => r.text);
	}

	/** Returns text + per-word bounding boxes and confidence scores. Used by the OCR API. */
	recognizeFull(
		imagePath: string,
		lang: OcrLanguage = "eng+amh",
	): Promise<OcrPageResult> {
		if (this.shuttingDown) {
			return Promise.reject(new Error("OCR service is shutting down"));
		}
		const pool = this.pools.get(lang);
		if (!pool)
			return Promise.reject(new Error(`No OCR pool for language: ${lang}`));
		if (
			pool.workers.every(
				(worker) => !worker.initializing && worker.worker === null,
			)
		) {
			return Promise.reject(
				new Error(`No OCR workers available for language: ${lang}`),
			);
		}
		return new Promise<OcrPageResult>((resolve, reject) => {
			pool.queue.push({ imagePath, resolve, reject });
			this.drainPool(pool);
		});
	}

	private drainPool(pool: LangPool): void {
		if (pool.queue.length === 0) return;
		const freeIdx = pool.workers.findIndex(
			(pw) => !pw.busy && !pw.initializing && pw.worker !== null,
		);
		if (freeIdx === -1) return;

		const task = pool.queue.shift();
		if (!task) return;

		const pw = pool.workers[freeIdx];
		pw.busy = true;

		this.runTask(pw, pool, freeIdx, task)
			.catch(() => {})
			.finally(() => {
				if (!this.shuttingDown) this.drainPool(pool);
			});
	}

	private async runTask(
		pw: PoolWorker,
		pool: LangPool,
		workerIdx: number,
		task: PendingTask,
	): Promise<void> {
		const timeoutPromise = new Promise<never>((_, reject) =>
			setTimeout(
				() =>
					reject(
						new Error(`OCR recognition timed out after ${TASK_TIMEOUT_MS}ms`),
					),
				TASK_TIMEOUT_MS,
			),
		);

		try {
			const result = await Promise.race([
				pw.worker?.recognize(task.imagePath) ??
					Promise.reject(new Error("Worker not initialized")),
				timeoutPromise,
			]);

			pw.busy = false;
			task.resolve({
				text: result.data.text.trim(),
				words: result.data.words.map((w) => ({
					text: w.text,
					confidence: w.confidence,
					bbox: {
						x0: w.bbox.x0,
						y0: w.bbox.y0,
						x1: w.bbox.x1,
						y1: w.bbox.y1,
					},
				})),
			});
		} catch (err) {
			pw.busy = false;
			const error = err instanceof Error ? err : new Error(String(err));

			if (!error.message.includes("timed out")) {
				this.logger.warn(
					`Worker ${workerIdx} (${pool.lang}) crashed: ${error.message} — reinitializing`,
				);
				pw.worker = null;
				this.initWorker(pool, workerIdx).catch((e) =>
					this.logger.error(
						`Worker ${workerIdx} (${pool.lang}) failed to reinitialize: ${e?.message}`,
					),
				);
			}

			task.reject(error);
		}
	}

	private async initWorker(pool: LangPool, idx: number): Promise<void> {
		if (!pool.workers[idx]) {
			pool.workers[idx] = { worker: null, busy: false, initializing: true };
		} else {
			pool.workers[idx].initializing = true;
			pool.workers[idx].worker = null;
		}

		const missingLanguages = pool.tesseractLangs.filter(
			(lang) => !existsSync(join(TESSDATA_PATH, `${lang}.traineddata`)),
		);
		if (missingLanguages.length > 0) {
			pool.workers[idx].initializing = false;
			this.logger.error(
				`Worker ${idx} (${pool.lang}) disabled: missing Tesseract language data in ${TESSDATA_PATH}: ${missingLanguages
					.map((lang) => `${lang}.traineddata`)
					.join(", ")}`,
			);
			return;
		}

		for (let attempt = 1; attempt <= INIT_RETRIES; attempt++) {
			try {
				const workerOptions: {
					langPath: string;
					gzip: boolean;
					logger?: (message: { status: string; progress: number }) => void;
				} = {
					langPath: TESSDATA_PATH,
					gzip: false,
				};
				if (process.env.NODE_ENV === "development") {
					workerOptions.logger = (m) => {
						if (m.status === "recognizing text") {
							this.logger.verbose(
								`Worker ${idx} (${pool.lang}): ${Math.round(m.progress * 100)}%`,
							);
						}
					};
				}
				const worker = await createWorker(
					pool.tesseractLangs,
					OEM.LSTM_ONLY,
					workerOptions,
				);

				await worker.setParameters({
					tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
					user_defined_dpi: "300",
				});

				pool.workers[idx].worker = worker;
				pool.workers[idx].initializing = false;
				this.logger.log(
					`Worker ${idx} (${pool.lang}) ready (attempt ${attempt})`,
				);
				this.drainPool(pool);
				return;
			} catch (err) {
				this.logger.warn(
					`Worker ${idx} (${pool.lang}) init attempt ${attempt}/${INIT_RETRIES} failed: ${(err as Error)?.message}`,
				);
				if (attempt < INIT_RETRIES) {
					await new Promise((r) => setTimeout(r, 2_000 * attempt));
				}
			}
		}

		pool.workers[idx].initializing = false;
		this.logger.error(
			`Worker ${idx} (${pool.lang}) failed to initialize after ${INIT_RETRIES} attempts — this slot will stay idle`,
		);
	}
}
