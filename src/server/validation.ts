import { z } from "zod";

import { POST_MAX_LENGTH } from "./env";

export const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(50, "Username must be at most 50 characters")
  .regex(
    /^[a-z0-9_@.+-]+$/i,
    "Username can only use letters, numbers, and _ @ . + -",
  )
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(9, "Password must be at least 9 characters")
  .max(200, "Password must be at most 200 characters");

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Display name is required")
  .max(50, "Display name must be at most 50 characters");

export const bioSchema = z
  .string()
  .trim()
  .max(160, "Bio must be at most 160 characters");

export const postContentSchema = z
  .string()
  .transform((value) => value.trim())
  .refine((value) => value.length > 0, "Post cannot be empty")
  .refine(
    (value) => value.length <= POST_MAX_LENGTH,
    `Post must be at most ${POST_MAX_LENGTH} characters`,
  );
