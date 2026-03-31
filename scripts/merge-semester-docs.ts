import fs from "node:fs";
import path from "node:path";

type SourceFile = {
  absPath: string;
  relPath: string;
  weekNumber: number | null;
};

function isDirectoryEntry(dirent: fs.Dirent) {
  return dirent.isDirectory();
}

function exists(p: string) {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}

function extractWeekNumber(relPath: string): number | null {
  // Matches: week12/, week_4/, week9-presentation/, 846_Group/week10/, etc.
  const match = relPath.match(/\bweek[_-]?(\d+)\b/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

function shouldSkipDirName(name: string) {
  const lower = name.toLowerCase();
  return (
    lower === "node_modules" ||
    lower === ".next" ||
    lower === ".git" ||
    lower === "artifacts" ||
    lower === "logs" ||
    lower === ".ds_store"
  );
}

function shouldIncludeFile(absPath: string) {
  const ext = path.extname(absPath).toLowerCase();
  if (ext !== ".md" && ext !== ".txt") return false;
  // Skip binary PDFs (but keep extracted *.pdf.md, which ends with .md)
  if (absPath.toLowerCase().endsWith(".pdf")) return false;
  return true;
}

function walkFiles(rootDir: string): string[] {
  const out: string[] = [];
  const stack: string[] = [rootDir];

  while (stack.length) {
    const dir = stack.pop();
    if (!dir) continue;

    let dirents: fs.Dirent[];
    try {
      dirents = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const dirent of dirents) {
      const name = dirent.name;
      const full = path.join(dir, name);

      if (dirent.isSymbolicLink()) continue;

      if (isDirectoryEntry(dirent)) {
        if (shouldSkipDirName(name)) continue;
        stack.push(full);
        continue;
      }

      if (dirent.isFile()) {
        if (!shouldIncludeFile(full)) continue;
        out.push(full);
      }
    }
  }

  return out;
}

function safeReadText(filePath: string): string {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function slugifyHeading(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const projectRoot = process.cwd();
function readArgValue(name: string): string | null {
  const args = process.argv.slice(2);
  const eqPrefix = `--${name}=`;
  for (const arg of args) {
    if (arg.startsWith(eqPrefix)) return arg.slice(eqPrefix.length);
  }
  const flag = `--${name}`;
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1]!;
  return null;
}

const sourcesRoot =
  readArgValue("sourcesRoot") ||
  process.env.SEMESTER_SOURCES_ROOT?.trim() ||
  path.resolve(projectRoot, "..");

const workspaceRoot = path.resolve(sourcesRoot);
const outPath = path.resolve(projectRoot, "docs/semester_guidelines_and_problems.md");

const roots: string[] = [];

const guilPath = path.resolve(workspaceRoot, "guil.md");
if (exists(guilPath)) roots.push(guilPath);

for (const dirent of fs.readdirSync(workspaceRoot, { withFileTypes: true })) {
  if (!dirent.isDirectory()) continue;
  const name = dirent.name;
  const lower = name.toLowerCase();

  if (
    lower === "gpt_version" ||
    lower === "microblog-app" ||
    lower === "vibe_coding_init" ||
    lower === "presentation" ||
    lower === "submissions" ||
    lower === "node_modules" ||
    lower === ".git" ||
    lower === ".next"
  ) {
    continue;
  }

  if (name === "846_Group" || lower.startsWith("week")) {
    roots.push(path.resolve(workspaceRoot, name));
  }
}

const absFiles: string[] = [];
for (const root of roots) {
  const stat = fs.statSync(root);
  if (stat.isFile()) {
    if (shouldIncludeFile(root)) absFiles.push(root);
    continue;
  }
  absFiles.push(...walkFiles(root));
}

const uniqueAbsFiles = [...new Set(absFiles)];

const sources: SourceFile[] = uniqueAbsFiles
  .map((absPath) => {
    const relPath = path.relative(workspaceRoot, absPath);
    let weekNumber = extractWeekNumber(relPath);
    if (relPath === "guil.md") weekNumber = 9;
    return { absPath, relPath, weekNumber };
  })
  .sort((a, b) => {
    const wa = a.weekNumber ?? 999;
    const wb = b.weekNumber ?? 999;
    if (wa !== wb) return wa - wb;
    return a.relPath.localeCompare(b.relPath);
  });

const generatedAt = new Date().toISOString();

const lines: string[] = [];
lines.push(`# Semester Guidelines + Problems (Merged)`);
lines.push("");
lines.push(`Use this as a guide, not a gold rule.`);
lines.push("");
lines.push(`Generated: ${generatedAt}`);
lines.push(`Sources merged: ${sources.length}`);
lines.push("");

// Table of contents grouped by week.
lines.push(`## Table of Contents`);
lines.push("");

const groups = new Map<string, SourceFile[]>();
for (const s of sources) {
  const label = s.weekNumber ? `Week ${s.weekNumber}` : "Other";
  const arr = groups.get(label) ?? [];
  arr.push(s);
  groups.set(label, arr);
}

if (sources.length === 0) {
  console.error(
    [
      "No semester source files were found.",
      "This command is meant to be run from the original course workspace, or with an explicit sources root.",
      "",
      `Tried sources root: ${workspaceRoot}`,
      "Provide sources via:",
      "- env var: SEMESTER_SOURCES_ROOT=/absolute/path/to/course/workspace",
      "- or CLI: npm run docs:merge -- --sourcesRoot /absolute/path",
      "",
      "Refusing to overwrite docs/semester_guidelines_and_problems.md.",
    ].join("\n"),
  );
  process.exit(1);
}

for (const [label, groupSources] of [...groups.entries()].sort((a, b) => {
  const an = a[0] === "Other" ? 999 : Number(a[0].replace(/\D+/g, ""));
  const bn = b[0] === "Other" ? 999 : Number(b[0].replace(/\D+/g, ""));
  if (an !== bn) return an - bn;
  return a[0].localeCompare(b[0]);
})) {
  const anchor = slugifyHeading(label);
  lines.push(`- [${label}](#${anchor})`);
  // Keep TOC compact: list file paths under each week only if small.
  if (groupSources.length <= 12) {
    for (const s of groupSources) {
      const fileAnchor = slugifyHeading(`source-${s.relPath}`);
      lines.push(`  - [${s.relPath}](#${fileAnchor})`);
    }
  }
}

lines.push("");

let currentLabel: string | null = null;
for (const s of sources) {
  const label = s.weekNumber ? `Week ${s.weekNumber}` : "Other";
  if (label !== currentLabel) {
    lines.push(`## ${label}`);
    lines.push("");
    currentLabel = label;
  }

  lines.push(`### Source: ${s.relPath}`);
  lines.push("");
  const contents = safeReadText(s.absPath);
  lines.push(contents.trimEnd());
  lines.push("");
  lines.push("---");
  lines.push("");
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n"), "utf8");

console.log(`Wrote ${path.relative(projectRoot, outPath)} (sources: ${sources.length})`);
