import { db } from "../db";
import { AppError } from "../errors";
import { bioSchema, displayNameSchema, usernameSchema } from "../validation";

export async function getUserProfileByUsername(usernameRaw: string) {
  const username = usernameSchema.parse(usernameRaw);
  const user = await db.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      createdAt: true,
    },
  });
  return user;
}

export async function updateMyProfile(userId: string, input: { displayName: string; bio?: string }) {
  const displayName = displayNameSchema.parse(input.displayName);
  const bio = input.bio != null && input.bio.trim().length > 0 ? bioSchema.parse(input.bio) : null;

  const updated = await db.user.update({
    where: { id: userId },
    data: {
      displayName,
      bio,
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      createdAt: true,
    },
  });

  return updated;
}

export function requireUserId(userId: string | null | undefined): string {
  if (!userId) throw new AppError("AUTH_REQUIRED", "Authentication required", { status: 401 });
  return userId;
}

