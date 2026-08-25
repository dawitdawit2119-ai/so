const fs = require("fs");
const path = require("path");

const en = JSON.parse(fs.readFileSync("src/locales/en/translation.json", "utf8"));
const am = JSON.parse(fs.readFileSync("src/locales/am/translation.json", "utf8"));

const lookup = (obj, dottedKey) => {
  const parts = dottedKey.split(".");
  let v = obj;
  for (const p of parts) {
    if (v == null || typeof v !== "object") return undefined;
    v = v[p];
  }
  return v;
};

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) files.push(full);
  }
};
walk("src");

const re = /toast\.(success|error)\s*\(\s*t\(\s*["`]([^"`]+)["`]\s*[,)]/g;

const findings = [];
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  let m;
  while ((m = re.exec(text)) !== null) {
    const variant = m[1];
    const key = m[2];
    const enHit = lookup(en, key);
    const amHit = lookup(am, key);
    findings.push({
      file: f.split(path.sep).join("/"),
      line: text.substring(0, m.index).split("\n").length,
      variant,
      key,
      enMissing: typeof enHit !== "string",
      amMissing: typeof amHit !== "string",
    });
  }
}

const missing = findings.filter(f => f.enMissing || f.amMissing);
console.log("Total toast.success/error t() calls:", findings.length);
console.log("Missing keys:", missing.length);
console.log();
if (missing.length === 0) {
  console.log("All keys exist in both locales.");
} else {
  for (const m of missing) {
    const tags = [];
    if (m.enMissing) tags.push("EN");
    if (m.amMissing) tags.push("AM");
    console.log(`[${tags.join("+")}] ${m.key}`);
    console.log(`    ${m.file}:${m.line}  toast.${m.variant}`);
  }
}
