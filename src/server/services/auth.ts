import crypto from "node:crypto";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";

import { db } from "../db";
import { AppError } from "../errors";
import { SESSION_TTL_DAYS } from "../env";
import { passwordSchema, usernameSchema, displayNameSchema } from "../validation";

export type PublicUser = {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  createdAt: Date;
};

export type SessionInfo = {
  token: string;
  expiresAt: Date;
};

function toPublicUser(user: {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  createdAt: Date;
}): PublicUser {
  return user;
}

export async function signUp(input: {
  username: string;
  password: string;
  displayName?: string;
}) {
  const username = usernameSchema.parse(input.username);
  const password = passwordSchema.parse(input.password);
  const displayNameRaw = input.displayName?.trim();
  const displayName = displayNameRaw ? displayNameSchema.parse(displayNameRaw) : username;

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await db.user.create({
      data: {
        username,
        displayName,
        passwordHash,
        createdAt: new Date(),
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        createdAt: true,
      },
    });

    return toPublicUser(user);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("CONFLICT", "Username is already taken", { status: 409 });
    }
    throw error;
  }
}

export async function verifyLogin(input: { username: string; password: string }) {
  const username = usernameSchema.parse(input.username);
  const password = passwordSchema.parse(input.password);

  const user = await db.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      passwordHash: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError("VALIDATION_ERROR", "Invalid username or password", { status: 400 });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new AppError("VALIDATION_ERROR", "Invalid username or password", { status: 400 });
  }

  return toPublicUser({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio,
    createdAt: user.createdAt,
  });
}

function sha256Hex(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function createSession(userId: string): Promise<SessionInfo> {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      createdAt: new Date(),
    },
  });

  return { token, expiresAt };
}

export async function deleteSessionByToken(token: string) {
  const tokenHash = sha256Hex(token);
  await db.session.deleteMany({ where: { tokenHash } });
}

export async function getUserBySessionToken(token: string): Promise<PublicUser | null> {
  const tokenHash = sha256Hex(token);
  const now = new Date();

  const session = await db.session.findUnique({
    where: { tokenHash },
    select: {
      expiresAt: true,
      user: {
        select: {
          id: true,
          username: true,
          displayName: true,
          bio: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt <= now) {
    await db.session.deleteMany({ where: { tokenHash } });
    return null;
  }

  return toPublicUser(session.user);
}
