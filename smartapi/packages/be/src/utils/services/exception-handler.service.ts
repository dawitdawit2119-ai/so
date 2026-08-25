import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
	Logger,
} from "@nestjs/common";
import { Request, Response } from "express";
import { QueryFailedError } from "typeorm";
import { ERROR_MESSAGES } from "./error-messages.map";
import { handlePostgresError, toSentenceCase } from "./query-failure.error";

type ExceptionLike = { message?: string; error?: string };
type HttpExceptionBody = { message?: string | string[]; error?: string };
type QueryFailedErrorWithDriver = QueryFailedError & { driverError?: unknown };
type StructuredValidationError = {
	message?: string;
	code?: string;
	reason?: string;
	field?: string;
	row?: number;
	rowType?: string;
	value?: unknown;
	[key: string]: unknown;
};

// AxiosError duck-type — avoids importing axios as a dependency
type AxiosLikeError = Error & {
	isAxiosError: true;
	code?: string;
	response?: { status?: number; data?: { message?: string | string[] } };
	config?: { baseURL?: string; url?: string };
};

type ConnectLikeError = Error & {
	code?: string;
	address?: string;
	port?: number;
	hostname?: string;
	config?: { baseURL?: string; url?: string };
};

function isAxiosError(e: unknown): e is AxiosLikeError {
	return (
		typeof e === "object" &&
		e !== null &&
		(e as AxiosLikeError).isAxiosError === true
	);
}

/** Resolve hostname/URL for outbound connect failures that only expose an IP. */
export function formatOutboundTarget(exception: unknown): string | undefined {
	if (typeof exception !== "object" || exception === null) {
		return undefined;
	}

	const err = exception as ConnectLikeError;

	if (err.config) {
		const base = err.config.baseURL ?? "";
		const path = err.config.url ?? "";
		if (base || path) {
			try {
				return new URL(path, base || undefined).toString();
			} catch {
				return `${base}${path}`;
			}
		}
	}

	if (
		err.code !== "ETIMEDOUT" &&
		err.code !== "ECONNREFUSED" &&
		err.code !== "ENOTFOUND"
	) {
		return undefined;
	}

	const minioHost = process.env.MINIO_ENDPOINT;
	if (minioHost) {
		const useSsl =
			process.env.MINIO_USE_SSL === "true" || Number(err.port) === 443;
		const scheme = useSsl ? "https" : "http";
		const configuredPort = Number.parseInt(
			process.env.MINIO_PORT || "9000",
			10,
		);
		const port = err.port ?? configuredPort;
		const portSuffix = port === 80 || port === 443 ? "" : `:${port}`;
		const resolved =
			err.address != null ? ` (resolved ${err.address}:${port})` : "";
		return `${scheme}://${minioHost}${portSuffix}${resolved}`;
	}

	if (err.hostname) {
		return `${err.hostname}:${err.port ?? ""}${
			err.address != null ? ` (resolved ${err.address})` : ""
		}`;
	}

	return undefined;
}

export function humanizeMessage(raw: string | string[]): string {
	if (Array.isArray(raw)) {
		return raw.map((m) => humanizeMessage(m)).join(". ");
	}

	const mapped = ERROR_MESSAGES[raw];
	if (mapped) return mapped;

	// Dynamic keys like "storage_file_not_found: path/to/file.docx"
	const colonIdx = raw.indexOf(":");
	if (colonIdx > 0) {
		const baseKey = raw.slice(0, colonIdx).trim();
		const detail = raw.slice(colonIdx + 1).trim();
		const baseMapped = ERROR_MESSAGES[baseKey];
		if (baseMapped) {
			if (!detail) {
				return baseMapped;
			}
			const prefix = baseMapped.replace(/\.\s*$/, "");
			return `${prefix}: ${detail}`;
		}
		if (/^[a-z][a-z0-9_]+$/.test(baseKey)) {
			const readable = toSentenceCase(baseKey);
			return detail ? `${readable}: ${detail}` : `${readable}.`;
		}
	}

	// Unmapped snake_case key — convert to readable sentence
	if (/^[a-z][a-z0-9_]+$/.test(raw)) {
		return `${toSentenceCase(raw)}.`;
	}

	return raw;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
	catch(exception: unknown, host: ArgumentsHost) {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		const request = ctx.getRequest<Request>();

		let status = HttpStatus.INTERNAL_SERVER_ERROR;
		let message = "Something went wrong. Please try again or contact support.";
		let stack: string | undefined = undefined;
		let errors: StructuredValidationError[] | undefined;

		if (exception instanceof HttpException) {
			status = exception.getStatus();
			const res = exception.getResponse() as string | HttpExceptionBody;
			if (typeof res === "string") {
				message = humanizeMessage(res);
			} else {
				const raw = Array.isArray(res.message)
					? res.message
					: (res.message ?? res.error ?? message);
				message = humanizeMessage(raw);

				const maybeErrors = (res as { errors?: unknown }).errors;
				if (Array.isArray(maybeErrors)) {
					errors = maybeErrors.map((error) => {
						if (typeof error !== "object" || error === null) {
							return { message: String(error) };
						}

						const structuredError = error as StructuredValidationError;
						const codeOrReason =
							typeof structuredError.code === "string"
								? structuredError.code
								: typeof structuredError.reason === "string"
									? structuredError.reason
									: undefined;
						const rawMessage =
							typeof structuredError.message === "string"
								? structuredError.message
								: codeOrReason;

						// Prefer "code:value" so humanizeMessage keeps the conflicting value
						const valueText =
							structuredError.value == null || structuredError.value === ""
								? ""
								: String(structuredError.value);
						const messageSource =
							rawMessage &&
							valueText &&
							typeof rawMessage === "string" &&
							!rawMessage.includes(valueText) &&
							!rawMessage.includes(":")
								? `${rawMessage}:${valueText}`
								: rawMessage;

						let humanized = messageSource
							? humanizeMessage(messageSource)
							: structuredError.message;

						// If we only had a code, still surface field + value clearly
						if (
							humanized &&
							valueText &&
							!String(humanized).includes(valueText)
						) {
							const fieldLabel =
								typeof structuredError.field === "string" &&
								structuredError.field.trim()
									? structuredError.field
									: undefined;
							humanized = fieldLabel
								? `${String(humanized).replace(/\.\s*$/, "")} (${fieldLabel}: ${valueText})`
								: `${String(humanized).replace(/\.\s*$/, "")}: ${valueText}`;
						}

						return {
							...structuredError,
							message: humanized,
						};
					});
				}
			}
		} else if (
			exception instanceof QueryFailedError ||
			(exception instanceof Error && exception.name === "QueryFailedError")
		) {
			const qfe = exception as QueryFailedErrorWithDriver;
			const {
				message: pgMessage,
				status: pgStatus,
				stack: pgStack,
			} = handlePostgresError(qfe.driverError);
			message = pgMessage;
			status = pgStatus;
			stack = pgStack;
		} else if (isAxiosError(exception)) {
			// Downstream service errors — extract their message if available
			const downstream = exception.response?.data;
			if (downstream?.message) {
				message = humanizeMessage(downstream.message);
			} else if (
				exception.code === "ECONNREFUSED" ||
				exception.code === "ENOTFOUND" ||
				exception.code === "ETIMEDOUT"
			) {
				message =
					"A required service is temporarily unavailable. Please try again later.";
			} else {
				message =
					"We were unable to complete your request. Please try again or contact support.";
			}
			status = exception.response?.status ?? HttpStatus.BAD_GATEWAY;
		} else if (exception instanceof Error) {
			// JS runtime errors expose internal details — never show them to users
			const isRuntimeError =
				exception instanceof TypeError ||
				exception instanceof ReferenceError ||
				exception instanceof SyntaxError ||
				exception instanceof RangeError ||
				/^Cannot (read|set) propert/i.test(exception.message) ||
				/is not (a function|defined)/i.test(exception.message) ||
				/Cannot destructure/i.test(exception.message);

			message = isRuntimeError
				? "Something went wrong on our end. Please try again or contact support."
				: humanizeMessage(exception.message);
			stack = exception.stack;
		} else if (typeof exception === "object" && exception !== null) {
			message = humanizeMessage(
				(exception as ExceptionLike).message ?? message,
			);
		}

		const outboundUrl = formatOutboundTarget(exception);
		const errorResponse = {
			statusCode: status,
			timestamp: new Date().toISOString(),
			path: request.url,
			message,
			...(errors && { errors }),
			stack,
		};

		Logger.error({
			...errorResponse,
			...(outboundUrl && { outboundUrl }),
			raw: exception,
		});
		response.status(status).json(errorResponse);
	}
}
