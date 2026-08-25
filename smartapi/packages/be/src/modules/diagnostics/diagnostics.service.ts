import { HttpService } from "@nestjs/axios";
import { Inject, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import type { Request } from "express";
import { Socket } from "node:net";
import { firstValueFrom } from "rxjs";
import { DataSource } from "typeorm";
import { EBase64Type, type MinioFileOptions } from "../minio/minio.type";
import { FileUploadService } from "../minio/minio.service";
import { DIAGNOSTICS_MODULE_OPTIONS } from "./diagnostics.constants";
import {
	type TClamavHealth,
	type TDbHealth,
	type TDiagnosticsModuleOptions,
	type TDownstreamHealth,
	type TDownstreamTarget,
	type THealthResponse,
	type TMinioHealth,
} from "./diagnostics.types";
import { getRefererDomain } from "../../utils/services/domain";

@Injectable()
export class DiagnosticsService {
	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		private readonly fileUploadService: FileUploadService,
		private readonly httpService: HttpService,
		@Inject(DIAGNOSTICS_MODULE_OPTIONS)
		private readonly options: TDiagnosticsModuleOptions,
	) {}

	async runHealth(req: Request): Promise<THealthResponse> {
		const protocol = this.getProtocol(req);
		const db = await this.checkDb();
		const minio = await this.checkMinio();
		const clamav = await this.checkClamav();
		const downstream = await this.checkDownstream(
			this.options.downstreamTargets ?? [],
		);

		const hasDownstreamFailure = downstream.some((entry) => !entry.ok);
		const hasClamavFailure = clamav ? !clamav.ok : false;
		const status =
			db.ok && minio.ok && !hasDownstreamFailure && !hasClamavFailure
				? "ok"
				: "degraded";

		return {
			status,
			timestamp: new Date().toISOString(),
			app: this.options.appName ?? process.env.APP_NAME ?? "unknown",
			protocol,
			db,
			minio,
			clamav,
			downstream,
		};
	}

	private get minioHealthObjectKey(): string {
		return this.options.minioHealthObjectKey ?? "diagnostics/health-check.txt";
	}

	private getProtocol(req: Request) {
		const forwardedHeader = req.headers["x-forwarded-proto"];
		const forwardedProtocol = Array.isArray(forwardedHeader)
			? forwardedHeader[0]
			: (forwardedHeader?.split(",")[0]?.trim() ?? null);

		return {
			reqProtocol: req.protocol ?? "http",
			forwardedProtocol,
			host: req.get?.("host") ?? null,
			forwardedHost: req.get?.("x-forwarded-host") ?? null,
			domain: getRefererDomain(req),
		};
	}

	private async checkDb(): Promise<TDbHealth> {
		const startedAt = Date.now();
		try {
			await this.dataSource.query("SELECT 1");
			return {
				ok: true,
				durationMs: Date.now() - startedAt,
				error: null,
			};
		} catch (error) {
			return {
				ok: false,
				durationMs: Date.now() - startedAt,
				error: this.readableError(error),
			};
		}
	}

	private async checkMinio(): Promise<TMinioHealth> {
		const bucket = process.env.MINIO_BUCKET ?? null;
		if (!bucket) {
			return {
				ok: false,
				bucket,
				objectKey: this.minioHealthObjectKey,
				existsBefore: false,
				uploadedNow: false,
				readable: false,
				error: "MINIO_BUCKET_is_not_defined",
			};
		}

		let existsBefore = false;
		let uploadedNow = false;
		let readable = false;

		const fileInfo: MinioFileOptions = {
			bucket,
			fileName: this.minioHealthObjectKey,
			contentType: EBase64Type.TXT,
			originalname: "health-check.txt",
		};

		try {
			await this.fileUploadService.getBuffer(fileInfo);
			existsBefore = true;
			readable = true;
		} catch {
			existsBefore = false;
		}

		if (!existsBefore) {
			try {
				const payload = Buffer.from(
					`health-check ${new Date().toISOString()}`,
					"utf-8",
				);
				await this.fileUploadService.uploadBufferAfterScan(
					bucket,
					this.minioHealthObjectKey,
					payload,
					payload.length,
				);
				uploadedNow = true;

				await this.fileUploadService.getBuffer(fileInfo);
				readable = true;
			} catch (error) {
				return {
					ok: false,
					bucket,
					objectKey: this.minioHealthObjectKey,
					existsBefore,
					uploadedNow,
					readable,
					error: this.readableError(error),
				};
			}
		}

		return {
			ok: readable,
			bucket,
			objectKey: this.minioHealthObjectKey,
			existsBefore,
			uploadedNow,
			readable,
			error: null,
		};
	}

	private async checkDownstream(
		targets: TDownstreamTarget[],
	): Promise<TDownstreamHealth[]> {
		return Promise.all(targets.map((target) => this.pingTarget(target)));
	}

	private async checkClamav(): Promise<TClamavHealth | null> {
		if (!this.options.clamav?.enabled) {
			return null;
		}

		const host =
			this.options.clamav.host ?? process.env.CLAMAV_HOST ?? "127.0.0.1";
		const port =
			this.options.clamav.port ?? Number(process.env.CLAMAV_PORT ?? 3310);
		const timeoutMs =
			this.options.clamav.timeoutMs ??
			Number(process.env.CLAMAV_TIMEOUT_MS ?? 5000);
		const startedAt = Date.now();

		try {
			const response = await this.pingClamd(host, port, timeoutMs);
			const ok = response.toUpperCase().includes("PONG");

			return {
				configured: true,
				ok,
				host,
				port,
				durationMs: Date.now() - startedAt,
				result: response,
				error: ok ? null : "clamav_ping_not_ok",
			};
		} catch (error) {
			return {
				configured: true,
				ok: false,
				host,
				port,
				durationMs: Date.now() - startedAt,
				result: null,
				error: this.readableError(error),
			};
		}
	}

	private pingClamd(
		host: string,
		port: number,
		timeoutMs: number,
	): Promise<string> {
		return new Promise((resolve, reject) => {
			const socket = new Socket();
			let response = "";
			let settled = false;

			const finish = (fn: () => void) => {
				if (settled) {
					return;
				}
				settled = true;
				socket.destroy();
				fn();
			};

			socket.setTimeout(timeoutMs);
			socket.once("error", (error) => finish(() => reject(error)));
			socket.once("timeout", () =>
				finish(() => reject(new Error("clamav_timeout"))),
			);

			socket.on("data", (chunk: Buffer) => {
				response += chunk.toString("utf-8");
			});

			socket.once("close", () => finish(() => resolve(response.trim())));

			socket.connect(port, host, () => {
				socket.end(Buffer.from("zPING\0", "utf-8"));
			});
		});
	}

	private async pingTarget(
		target: TDownstreamTarget,
	): Promise<TDownstreamHealth> {
		const baseUrl = target.baseUrl?.trim();
		if (!baseUrl) {
			return {
				name: target.name,
				envDefined: false,
				url: null,
				ok: false,
				statusCode: null,
				durationMs: null,
				error: "base_url_not_defined",
			};
		}

		const url = `${baseUrl.replace(/\/$/, "")}/api/health`;
		const startedAt = Date.now();

		try {
			const response = await firstValueFrom(
				this.httpService.get(url, {
					timeout: Number(process.env.HEALTH_PING_TIMEOUT_MS ?? 1500),
					validateStatus: () => true,
				}),
			);

			const statusCode = response.status;
			const ok = statusCode >= 200 && statusCode < 300;

			return {
				name: target.name,
				envDefined: true,
				url,
				ok,
				statusCode,
				durationMs: Date.now() - startedAt,
				error: ok ? null : `unexpected_status_${statusCode}`,
			};
		} catch (error) {
			return {
				name: target.name,
				envDefined: true,
				url,
				ok: false,
				statusCode: null,
				durationMs: Date.now() - startedAt,
				error: this.readableError(error),
			};
		}
	}

	private readableError(error: unknown): string {
		if (error instanceof Error) {
			return error.message;
		}

		if (typeof error === "string") {
			return error;
		}

		return "unknown_error";
	}
}
