import * as fs from "node:fs";
import { join } from "node:path";
import * as Handlebars from "handlebars";

let letterTemplatePartialsRegistered = false;

function resolvePartialsDir(): string | null {
	const candidates = [
		join(process.cwd(), "src/module/record/templates/record/partials"),
		join(
			process.cwd(),
			"dist/apps/server/record/src/module/record/templates/record/partials",
		),
		join(__dirname, "partials"),
	];

	for (const dir of candidates) {
		if (fs.existsSync(dir)) {
			return dir;
		}
	}

	return null;
}

export function ensureLetterTemplatePartials(): void {
	if (letterTemplatePartialsRegistered) return;

	const partialsDir = resolvePartialsDir();
	if (!partialsDir) {
		console.warn(
			"[ensureLetterTemplatePartials] Partials directory not found; letter sections may render empty.",
		);
		letterTemplatePartialsRegistered = true;
		return;
	}

	for (const file of fs.readdirSync(partialsDir)) {
		if (!file.endsWith(".hbs")) continue;
		const partialName = file.replace(/\.hbs$/, "");
		const content = fs.readFileSync(join(partialsDir, file), "utf8");
		Handlebars.registerPartial(partialName, content);
	}

	letterTemplatePartialsRegistered = true;
}
