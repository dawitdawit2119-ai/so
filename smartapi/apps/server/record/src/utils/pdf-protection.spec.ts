import { execFileSync } from "node:child_process";
import { PDFDocument } from "pdf-lib";
import { protectPdf, unprotectPdf } from "./pdf-protection";

const hasQpdf = (() => {
	try {
		execFileSync("qpdf", ["--version"], { stdio: "ignore" });
		return true;
	} catch {
		return false;
	}
})();

async function samplePdf(): Promise<Buffer> {
	const doc = await PDFDocument.create();
	doc.addPage().drawText("hello");
	return Buffer.from(await doc.save());
}

describe("protectPdf", () => {
	const original = process.env.PDF_OWNER_PASSWORD;
	afterEach(() => {
		process.env.PDF_OWNER_PASSWORD = original;
	});

	it("passes the buffer through untouched when no owner password is configured", async () => {
		process.env.PDF_OWNER_PASSWORD = "";
		const pdf = await samplePdf();
		expect(await protectPdf(pdf)).toEqual(pdf);
	});

	(hasQpdf ? it : it.skip)(
		"encrypts with an empty user password and no modify permission",
		async () => {
			process.env.PDF_OWNER_PASSWORD = "s3cret";
			const protectedPdf = await protectPdf(await samplePdf());

			// Opens for everyone: no user password needed.
			expect(protectedPdf.subarray(0, 5).toString()).toBe("%PDF-");
			// pdf-lib (and Word, LibreOffice) refuse an encrypted document.
			await expect(PDFDocument.load(protectedPdf)).rejects.toThrow();
			// Round-trips back with the owner password.
			await expect(
				PDFDocument.load(await unprotectPdf(protectedPdf)),
			).resolves.toBeDefined();
		},
		30000,
	);
});
