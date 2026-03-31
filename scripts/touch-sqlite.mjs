import fs from "node:fs";
import path from "node:path";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node scripts/touch-sqlite.mjs <path-to-db-file>");
  process.exit(1);
}

fs.mkdirSync(path.dirname(filePath), { recursive: true });
fs.closeSync(fs.openSync(filePath, "a"));

