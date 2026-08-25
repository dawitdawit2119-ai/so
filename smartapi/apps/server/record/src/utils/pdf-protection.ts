import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import * as fs from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { PDFDocument } from "pdf-lib";

const exec = promisify(execFile);

const getOwnerPassword = () => process.env.PDF_OWNER_PASSWORD?.trim();

/**
 * Runs qpdf over a buffer through temp files.
 * qpdf exits with 3 on "completed with warnings" — the output file is still valid.
 */
async function runQpdf(
	input: Buffer,
	buildArgs: (inPath: string, outPath: string) => string[],
): Promise<Buffer> {
	const base = join(tmpdir(), `qpdf-${randomUUID()}`);
	const inPath = `${base}-in.pdf`;
	const outPath = `${base}-out.pdf`;
	await fs.writeFile(inPath, input);
	try {
		try {
			await exec("qpdf", buildArgs(inPath, outPath));
		} catch (error: any) {
			if (error?.code !== 3) {
				throw new Error(
					`qpdf failed: ${error?.code === "ENOENT" ? "qpdf binary not installed" : (error?.stderr ?? error?.message)}`,
				);
			}
		}
		return await fs.readFile(outPath);
	} finally {
		await Promise.all([
			fs.unlink(inPath).catch(() => {}),
			fs.unlink(outPath).catch(() => {}),
		]);
	}
}

/** Bakes interactive form fields into static page content so viewers can't type into them. */
async function flattenFormFields(input: Buffer): Promise<Buffer> {
	try {
		const doc = await PDFDocument.load(input);
		const form = doc.getForm();
		if (form.getFields().length === 0) return input;
		form.flatten();
		return Buffer.from(await doc.save());
	} catch {
		// Not flattenable (missing appearance streams, already protected) — encryption still applies.
		return input;
	}
}

/**
 * Makes a generated PDF read-only: anyone can open and print it without a password,
 * but modifying it (or extracting its text into Word) requires PDF_OWNER_PASSWORD.
 *
 * No-op when PDF_OWNER_PASSWORD is unset. Throws when it is set but qpdf is unavailable,
 * so an unprotected PDF is never silently produced.
 */
export async function protectPdf(buffer: Buffer | Uint8Array): Promise<Buffer> {
	const input = Buffer.from(buffer);
	const password = getOwnerPassword();
	if (!password) return input;

	const flattened = await flattenFormFields(input);
	return runQpdf(flattened, (inPath, outPath) => [
		"--encrypt",
		"", // empty user password — opens for everyone, no prompt
		password,
		"256",
		"--modify=none",
		"--extract=n",
		"--print=full",
		"--allow-insecure", // required by qpdf for empty-user-password AES-256
		"--",
		inPath,
		outPath,
	]);
}

/** Strips our own protection so pdf-lib can post-process a PDF we previously protected. */
export async function unprotectPdf(buffer: Buffer): Promise<Buffer> {
	const password = getOwnerPassword();
	if (!password) return buffer;
	return runQpdf(buffer, (inPath, outPath) => [
		"--decrypt",
		`--password=${password}`,
		inPath,
		outPath,
	]);
}
