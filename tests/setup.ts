import fs from "node:fs";
import path from "node:path";

import { afterAll, beforeEach } from "vitest";

import { db } from "@/server/db";
import { LOG_FILE } from "@/server/env";

function truncateLogFile() {
  const filePath = path.resolve(process.cwd(), LOG_FILE);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, "");
}

truncateLogFile();

beforeEach(async () => {
  await db.like.deleteMany();
  await db.session.deleteMany();
  await db.post.deleteMany();
  await db.user.deleteMany();
});

afterAll(async () => {
  await db.$disconnect();
});

