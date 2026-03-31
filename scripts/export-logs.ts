import fs from "node:fs";
import path from "node:path";

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

function readJsonLines(filePath: string) {
  if (!fs.existsSync(filePath)) return [] as Record<string, JsonValue>[];
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const out: Record<string, JsonValue>[] = [];
  for (const line of lines) {
    try {
      out.push(JSON.parse(line) as Record<string, JsonValue>);
    } catch {
      // ignore malformed lines
    }
  }
  return out;
}

function writeFile(filePath: string, contents: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, contents);
}

function countByEvent(entries: Record<string, JsonValue>[]) {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const event =
      typeof entry.event === "string"
        ? entry.event
        : typeof entry.msg === "string"
          ? entry.msg
          : "unknown";
    counts.set(event, (counts.get(event) ?? 0) + 1);
  }
  return Object.fromEntries([...counts.entries()].sort((a, b) => b[1] - a[1]));
}

function readVitestReport(filePath: string) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, JsonValue>;
    return parsed;
  } catch {
    return null;
  }
}

function vitestSummary(report: Record<string, JsonValue> | null) {
  if (!report) return null;

  const numTotalTests = typeof report.numTotalTests === "number" ? report.numTotalTests : null;
  const numPassedTests = typeof report.numPassedTests === "number" ? report.numPassedTests : null;
  const numFailedTests = typeof report.numFailedTests === "number" ? report.numFailedTests : null;
  const success = typeof report.success === "boolean" ? report.success : null;

  return { numTotalTests, numPassedTests, numFailedTests, success };
}

const root = process.cwd();
const appLogPath = path.resolve(root, "artifacts/logs/app.jsonl");
const testLogPath = path.resolve(root, "artifacts/logs/test.jsonl");
const vitestReportPath = path.resolve(root, "artifacts/logs/vitest-report.json");

const appEntries = readJsonLines(appLogPath);
const testEntries = readJsonLines(testLogPath);
const vitestReport = readVitestReport(vitestReportPath);

const exportJson = {
  generatedAt: new Date().toISOString(),
  sources: {
    app: path.relative(root, appLogPath),
    test: path.relative(root, testLogPath),
    vitest: path.relative(root, vitestReportPath),
  },
  app: {
    count: appEntries.length,
    countsByEvent: countByEvent(appEntries),
    entries: appEntries,
  },
  test: {
    count: testEntries.length,
    countsByEvent: countByEvent(testEntries),
    entries: testEntries,
  },
  vitest: {
    summary: vitestSummary(vitestReport),
    report: vitestReport,
  },
} as const;

const exportJsonPath = path.resolve(root, "logs/export.json");
writeFile(exportJsonPath, JSON.stringify(exportJson, null, 2));

const mdLines: string[] = [];
mdLines.push(`# Logs Export`);
mdLines.push(``);
mdLines.push(`Generated: ${exportJson.generatedAt}`);
mdLines.push(``);

function renderCounts(title: string, counts: Record<string, number>) {
  mdLines.push(`## ${title}`);
  mdLines.push(``);
  if (Object.keys(counts).length === 0) {
    mdLines.push(`(no entries)`);
    mdLines.push(``);
    return;
  }
  mdLines.push(`| event | count |`);
  mdLines.push(`| --- | ---: |`);
  for (const [event, count] of Object.entries(counts)) {
    mdLines.push(`| \`${event}\` | ${count} |`);
  }
  mdLines.push(``);
}

renderCounts("App Logs", exportJson.app.countsByEvent);
renderCounts("Test Logs", exportJson.test.countsByEvent);

mdLines.push(`## Vitest`);
mdLines.push(``);
if (exportJson.vitest.summary) {
  mdLines.push(`- success: ${String(exportJson.vitest.summary.success)}`);
  mdLines.push(`- total tests: ${String(exportJson.vitest.summary.numTotalTests)}`);
  mdLines.push(`- passed: ${String(exportJson.vitest.summary.numPassedTests)}`);
  mdLines.push(`- failed: ${String(exportJson.vitest.summary.numFailedTests)}`);
} else {
  mdLines.push(`(no vitest report found)`);
}
mdLines.push(``);

const exportMdPath = path.resolve(root, "logs/export.md");
writeFile(exportMdPath, mdLines.join("\n"));

console.log(`Wrote ${path.relative(root, exportJsonPath)} and ${path.relative(root, exportMdPath)}`);
