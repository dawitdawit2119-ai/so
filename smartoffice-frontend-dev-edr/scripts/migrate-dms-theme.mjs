/**
 * One-time migration helper: replace legacy DMS color classes with dms-* tokens.
 * Run: node scripts/migrate-dms-theme.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dmsRoot = path.join(__dirname, "../src/DMS");

const replacements = [
  // Combined light + dark pairs (longest first)
  ["bg-[#FAF9F8] dark:bg-gray-950", "bg-dms-bg"],
  ["bg-[#FAF9F8] dark:bg-gray-900", "bg-dms-bg"],
  ["bg-[#FAFAFA] dark:bg-gray-900", "bg-dms-surface-secondary"],
  ["bg-[#FAFAFA] dark:bg-gray-800", "bg-dms-surface-secondary"],
  ["bg-white dark:bg-gray-950", "bg-dms-surface"],
  ["bg-white dark:bg-gray-900", "bg-dms-surface"],
  ["bg-white dark:bg-gray-800", "bg-dms-surface"],
  ["bg-[#F3F2F1] dark:bg-gray-800", "bg-dms-surface-secondary"],
  ["bg-[#F5F5F5] dark:bg-gray-800", "bg-dms-surface-secondary"],
  ["bg-[#EEF6FF] dark:bg-sky-950", "bg-dms-accent-subtle"],
  ["bg-[#EEF6FF] dark:bg-sky-950/30", "bg-dms-accent-subtle"],
  ["bg-[#EEF6FF] dark:bg-gray-800", "bg-dms-selected"],
  ["bg-[#E8F3FC] dark:bg-gray-800", "bg-dms-selected"],
  ["bg-[#EFF6FC] dark:bg-gray-800", "bg-dms-selected"],
  ["text-[#201F1E] dark:text-gray-100", "text-dms-text"],
  ["text-[#323130] dark:text-gray-100", "text-dms-text-strong"],
  ["text-[#605E5C] dark:text-gray-400", "text-dms-text-secondary"],
  ["text-[#605E5C] dark:text-gray-300", "text-dms-text-secondary"],
  ["text-[#A19F9D] dark:text-gray-500", "text-dms-text-disabled"],
  ["text-[#A19F9D] dark:text-gray-400", "text-dms-text-disabled"],
  ["border-[#EDEBE9] dark:border-gray-800", "border-dms-border"],
  ["border-[#EDEBE9] dark:border-gray-700", "border-dms-border"],
  ["border-[#E1DFDD] dark:border-gray-700", "border-dms-border"],
  ["hover:bg-[#F3F2F1] dark:hover:bg-gray-800", "hover:bg-dms-hover"],
  ["hover:bg-[#F5F5F5] dark:hover:bg-gray-800", "hover:bg-dms-hover"],
  ["hover:bg-[#E1DFDD] dark:hover:bg-gray-700", "hover:bg-dms-hover"],
  ["hover:bg-[#EEF6FF] dark:hover:bg-gray-800", "hover:bg-dms-selected"],
  ["text-[#0F6CBD] dark:text-sky-300", "text-dms-accent"],
  ["text-[#0F6CBD] dark:text-sky-400", "text-dms-accent"],
  ["text-[#0F6CBD] dark:text-sky-500", "text-dms-accent"],
  ["text-[#115EA3] dark:text-sky-400", "text-dms-accent"],
  ["text-[#0078D4] dark:text-sky-400", "text-dms-accent"],
  ["bg-[#0F6CBD] dark:bg-sky-600", "bg-dms-accent"],
  ["bg-[#0F6CBD] hover:bg-[#115EA3] dark:hover:bg-sky-700", "bg-dms-accent hover:bg-dms-accent-hover"],
  ["hover:bg-[#115EA3] dark:hover:bg-sky-700", "hover:bg-dms-accent-hover"],
  ["hover:bg-[#0B5CAD] dark:hover:bg-sky-700", "hover:bg-dms-accent-hover"],
  ["border-[#D0E7FF] dark:border-sky-800", "border-dms-accent-border"],
  ["ring-[#0F6CBD] dark:ring-sky-500", "ring-dms-ring"],
  ["focus-visible:ring-[#0F6CBD]", "focus-visible:ring-dms-ring"],
  ["focus:ring-[#0F6CBD]", "focus:ring-dms-ring"],
  // Standalone hex (light)
  ["bg-[#0F6CBD]", "bg-dms-accent"],
  ["text-[#0F6CBD]", "text-dms-accent"],
  ["border-[#0F6CBD]", "border-dms-accent"],
  ["ring-[#0F6CBD]", "ring-dms-ring"],
  ["bg-[#115EA3]", "bg-dms-accent-hover"],
  ["hover:bg-[#115EA3]", "hover:bg-dms-accent-hover"],
  ["hover:bg-[#0B5CAD]", "hover:bg-dms-accent-hover"],
  ["text-[#115EA3]", "text-dms-accent"],
  ["text-[#0078D4]", "text-dms-accent"],
  ["bg-[#EEF6FF]", "bg-dms-accent-subtle"],
  ["bg-[#E8F3FC]", "bg-dms-accent-subtle"],
  ["bg-[#EFF6FC]", "bg-dms-accent-subtle"],
  ["border-[#D0E7FF]", "border-dms-accent-border"],
  ["bg-[#FAF9F8]", "bg-dms-bg"],
  ["bg-[#FAFAFA]", "bg-dms-surface-secondary"],
  ["bg-[#F3F2F1]", "bg-dms-hover"],
  ["bg-[#F5F5F5]", "bg-dms-surface-secondary"],
  ["text-[#201F1E]", "text-dms-text"],
  ["text-[#323130]", "text-dms-text-strong"],
  ["text-[#605E5C]", "text-dms-text-secondary"],
  ["text-[#A19F9D]", "text-dms-text-disabled"],
  ["border-[#EDEBE9]", "border-dms-border"],
  ["border-[#E1DFDD]", "border-dms-border"],
  // Dark-only grays → semantic (when not paired)
  ["dark:bg-gray-950", "bg-dms-bg"],
  ["dark:bg-gray-900", "bg-dms-surface"],
  ["dark:bg-gray-800", "bg-dms-surface-secondary"],
  ["dark:bg-gray-700", "bg-dms-hover"],
  ["dark:hover:bg-gray-800", "hover:bg-dms-hover"],
  ["dark:hover:bg-gray-700", "hover:bg-dms-hover"],
  ["dark:text-gray-100", "text-dms-text"],
  ["dark:text-gray-200", "text-dms-text"],
  ["dark:text-gray-300", "text-dms-text-secondary"],
  ["dark:text-gray-400", "text-dms-text-secondary"],
  ["dark:text-gray-500", "text-dms-text-disabled"],
  ["dark:border-gray-800", "border-dms-border"],
  ["dark:border-gray-700", "border-dms-border"],
  ["dark:text-sky-300", "text-dms-accent"],
  ["dark:text-sky-400", "text-dms-accent"],
  ["dark:text-sky-500", "text-dms-accent"],
  ["dark:bg-sky-950", "bg-dms-accent-subtle"],
  ["dark:bg-sky-950/30", "bg-dms-accent-subtle"],
  ["dark:bg-sky-600", "bg-dms-accent"],
  ["dark:hover:bg-sky-700", "hover:bg-dms-accent-hover"],
  ["dark:border-sky-800", "border-dms-accent-border"],
  ["dark:ring-sky-500", "ring-dms-ring"],
  ["dark:before:bg-sky-400", "before:bg-dms-accent"],
  // Second pass — leftovers & duplicates
  ["bg-[#8AB4F8] bg-dms-accent", "bg-dms-accent"],
  ["hover:bg-[#106EBE] hover:bg-dms-accent-hover", "hover:bg-dms-accent-hover"],
  ["hover:bg-[#106EBE]", "hover:bg-dms-accent-hover"],
  ["focus:ring-[#8AB4F8]/30 dark:focus:ring-sky-500/30", "focus:ring-dms-ring/30"],
  ["focus:border-[#8AB4F8] focus:ring-1 focus:ring-[#8AB4F8]", "focus:border-dms-accent focus:ring-1 focus:ring-dms-ring"],
  ["dark:focus:border-sky-500 dark:focus:ring-sky-500", "focus:border-dms-accent focus:ring-dms-ring"],
  ["dark:placeholder:text-gray-500", "placeholder:text-dms-text-disabled"],
  ["placeholder:text-gray-400 dark:placeholder:text-gray-500", "placeholder:text-dms-text-disabled"],
  ["dark:hover:bg-gray-900/40", "hover:bg-dms-hover"],
  ["dark:hover:bg-gray-900", "hover:bg-dms-hover"],
  ["dark:hover:text-gray-100", "hover:text-dms-text"],
  ["dark:hover:text-gray-200", "hover:text-dms-text-strong"],
  ["dark:group-hover:text-gray-200", "group-hover:text-dms-text-strong"],
  ["dark:text-gray-600", "text-dms-text-disabled"],
  ["dark:disabled:bg-gray-800", "disabled:bg-dms-hover"],
  ["dark:disabled:text-gray-500", "disabled:text-dms-text-disabled"],
  ["dark:bg-sky-500", "bg-dms-accent"],
  ["dark:bg-sky-400/15", "bg-dms-accent/15"],
  ["dark:border-sky-500", "border-dms-accent"],
  ["bg-[#8AB4F8] text-white dark:border-sky-500 dark:bg-sky-500", "bg-dms-accent text-dms-accent-foreground border-dms-accent"],
  ["dark:focus:ring-offset-gray-900", "focus:ring-offset-dms-bg"],
  ["dark:focus-visible:ring-sky-400/30", "focus-visible:ring-dms-ring/30"],
  ["text-gray-900 text-dms-text", "text-dms-text"],
  ["text-gray-500 text-dms-text-secondary", "text-dms-text-secondary"],
  ["text-gray-600 text-dms-text-secondary", "text-dms-text-secondary"],
  ["text-gray-400 hover:text-gray-600 dark:hover:text-gray-200", "text-dms-text-disabled hover:text-dms-text-secondary"],
  ["border-gray-100 border-dms-border", "border-dms-border"],
  ["hover:bg-gray-100 hover:bg-dms-hover", "hover:bg-dms-hover"],
  ["text-gray-600 hover:text-gray-900 text-dms-text-secondary dark:hover:text-gray-100", "text-dms-text-secondary hover:text-dms-text"],
  ["bg-gray-100 text-gray-600 bg-dms-surface-secondary text-dms-text-secondary", "bg-dms-surface-secondary text-dms-text-secondary"],
  ["text-sm text-gray-500", "text-sm text-dms-text-secondary"],
  ["text-sm text-gray-600", "text-sm text-dms-text-secondary"],
  ["text-gray-600", "text-dms-text-secondary"],
  ["text-gray-500", "text-dms-text-secondary"],
  ["text-gray-400", "text-dms-text-disabled"],
  ["text-gray-900", "text-dms-text-strong"],
  ["text-gray-700", "text-dms-text"],
  ["border-gray-300", "border-dms-border"],
  ["hover:bg-gray-50", "hover:bg-dms-hover"],
  ["bg-gray-50", "bg-dms-surface-secondary"],
  ["bg-gray-100", "bg-dms-surface-secondary"],
  // Third pass — #8AB4F8 leftovers & outline/ring
  ["outline-[#8AB4F8]", "outline-dms-accent"],
  ["ring-[#8AB4F8]", "ring-dms-ring"],
  ["ring-1 ring-[#8AB4F8]", "ring-1 ring-dms-ring"],
  ["ring-2 ring-[#8AB4F8]/20", "ring-2 ring-dms-ring/20"],
  ["focus:ring-[#8AB4F8]", "focus:ring-dms-ring"],
  ["focus:ring-1 focus:ring-[#8AB4F8]", "focus:ring-1 focus:ring-dms-ring"],
  ["focus:ring-2 focus:ring-[#8AB4F8]/25", "focus:ring-2 focus:ring-dms-ring/25"],
  ["focus:border-[#8AB4F8]", "focus:border-dms-accent"],
  ["focus-visible:ring-[#8AB4F8]/30", "focus-visible:ring-dms-ring/30"],
  ["focus-visible:border-[#8AB4F8]", "focus-visible:border-dms-accent"],
  ["hover:border-[#8AB4F8]", "hover:border-dms-accent"],
  ["border-[#8AB4F8]", "border-dms-accent"],
  ["bg-[#8AB4F8]/5", "bg-dms-accent/5"],
  ["bg-[#8AB4F8]/10", "bg-dms-accent/10"],
  ["border-[#8AB4F8]/20", "border-dms-accent/20"],
  ["bg-[#8AB4F8]", "bg-dms-accent"],
  ["bg-[#8AB4F8] hover:bg-dms-accent-hover bg-dms-accent", "bg-dms-accent hover:bg-dms-accent-hover"],
  ["bg-[#8AB4F8] text-white hover:bg-dms-accent-hover bg-dms-accent", "bg-dms-accent text-dms-accent-foreground hover:bg-dms-accent-hover"],
  ["bg-[#8AB4F8] text-white hover:bg-dms-accent-hover", "bg-dms-accent text-dms-accent-foreground hover:bg-dms-accent-hover"],
  ["bg-[#8AB4F8] text-white", "bg-dms-accent text-dms-accent-foreground"],
  ["border-[#8AB4F8] border-dms-accent bg-[#8AB4F8] bg-dms-accent", "border-dms-accent bg-dms-accent"],
  ["border-[#8AB4F8] border-dms-accent", "border-dms-accent"],
  ["ring-[#8AB4F8] ring-dms-ring", "ring-dms-ring"],
  ["dark:outline-sky-500", "outline-dms-accent"],
  ["dark:hover:bg-sky-500", "hover:bg-dms-accent-hover"],
  ["dark:hover:border-sky-500", "hover:border-dms-accent"],
  ["dark:focus:border-sky-500", "focus:border-dms-accent"],
  ["dark:focus:ring-sky-500", "focus:ring-dms-ring"],
  ["dark:focus:ring-sky-500/25", "focus:ring-dms-ring/25"],
  ["dark:border-sky-600", "border-dms-accent"],
  ["dark:border-gray-600", "border-dms-border"],
  ["dark:hover:border-gray-500", "hover:border-dms-border"],
  ["dark:text-white", "text-dms-text-strong"],
  ["border-[#8A8886]", "border-dms-border"],
  ["border-[#C8C6C4]", "border-dms-border"],
  ["hover:border-[#8A8886]", "hover:border-dms-border"],
  ["bg-white", "bg-dms-surface"],
  // Fourth pass — cleanup leftovers
  ["bg-[#EDEBE9] bg-dms-surface-secondary", "bg-dms-surface-secondary"],
  ["bg-[#EDEBE9] bg-dms-hover", "bg-dms-hover"],
  ["bg-[#EDEBE9]", "bg-dms-surface-secondary"],
  ["ring-[#EDEBE9]", "ring-dms-border"],
  ["divide-[#EDEBE9] dark:divide-gray-800", "divide-dms-border"],
  ["dark:divide-gray-800", "divide-dms-border"],
  ["dark:ring-gray-700", "ring-dms-border"],
  ["dark:bg-sky-900/40", "bg-dms-accent-subtle"],
  ["dark:bg-sky-400", ""],
  ["dark:border-t-sky-400", "border-t-dms-accent"],
  ["border-t-[#8AB4F8] border-dms-border", "border-t-dms-accent border-dms-border"],
  ["border-t-[#8AB4F8]", "border-t-dms-accent"],
  ["dark:border-sky-400/70 dark:text-sky-200 dark:hover:bg-sky-950/30", "hover:bg-dms-accent-subtle"],
  ["hover:bg-[#E1F5FE]", "hover:bg-dms-accent-subtle"],
  ["border-[#F3F2F1] border-dms-border", "border-dms-border"],
  ["text-dms-text text-dms-text", "text-dms-text"],
  ["text-dms-text-strong text-dms-text", "text-dms-text-strong"],
  ["bg-dms-accent bg-dms-accent", "bg-dms-accent"],
  ["border-dms-border border-dms-border", "border-dms-border"],
  ["bg-dms-surface text-dms-text-strong text-dms-text", "bg-dms-surface text-dms-text-strong"],
  ["hover:text-dms-text-strong hover:text-dms-text", "hover:text-dms-text-strong"],
  ["dark:border-sky-600 bg-dms-accent", "border-dms-accent bg-dms-accent"],
  ["border-dms-border bg-dms-surface text-dms-text-strong text-dms-text", "border-dms-border bg-dms-surface text-dms-text-strong"],
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) files.push(full);
  }
  return files;
}

let totalFiles = 0;
let totalReplacements = 0;

for (const file of walk(dmsRoot)) {
  if (file.includes(`${path.sep}theme${path.sep}`)) continue;
  if (file.endsWith("DmsThemeProvider.tsx")) continue;

  let content = fs.readFileSync(file, "utf8");
  let changed = false;

  for (const [from, to] of replacements) {
    if (content.includes(from)) {
      const count = content.split(from).length - 1;
      content = content.split(from).join(to);
      totalReplacements += count;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(file, content, "utf8");
    totalFiles++;
  }
}

console.log(`Updated ${totalFiles} files with ${totalReplacements} replacements.`);
