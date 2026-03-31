import { describe, expect, test } from "vitest";

import { db } from "@/server/db";
import { POST_MAX_LENGTH } from "@/server/env";

import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as createPost } from "@/app/api/posts/route";
import { POST as like } from "@/app/api/posts/[postId]/like/route";
import { POST as reply } from "@/app/api/posts/[postId]/reply/route";
import { POST as unlike } from "@/app/api/posts/[postId]/unlike/route";

function extractCookie(setCookie: string | null): string {
  if (!setCookie) throw new Error("Missing Set-Cookie header");
  return setCookie.split(";")[0]!;
}

function jsonRequest(url: string, init: RequestInit & { body?: unknown; cookie?: string } = {}) {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  headers.set("content-type", "application/json");
  headers.set("host", "localhost");
  headers.set("origin", "http://localhost");
  if (init.cookie) headers.set("cookie", init.cookie);

  const body = init.body !== undefined ? JSON.stringify(init.body) : undefined;
  return new Request(url, { ...init, headers, body });
}

describe("API flows", () => {
  test("signup -> create post -> like/unlike -> reply (one level) -> logout", async () => {
    const signupRes = await signup(
      jsonRequest("http://localhost/api/auth/signup", {
        method: "POST",
        body: { username: "alice", password: "password12345", displayName: "Alice" },
      }),
    );
    expect(signupRes.status).toBe(201);
    const sessionCookie = extractCookie(signupRes.headers.get("set-cookie"));

    const postRes = await createPost(
      jsonRequest("http://localhost/api/posts", {
        method: "POST",
        cookie: sessionCookie,
        body: { content: "hello world" },
      }),
    );
    expect(postRes.status).toBe(201);
    const { postId } = (await postRes.json()) as { postId: string };

    const likeRes1 = await like(
      jsonRequest(`http://localhost/api/posts/${postId}/like`, {
        method: "POST",
        cookie: sessionCookie,
        body: {},
      }),
      { params: Promise.resolve({ postId }) },
    );
    expect(likeRes1.status).toBe(200);

    const likeRes2 = await like(
      jsonRequest(`http://localhost/api/posts/${postId}/like`, {
        method: "POST",
        cookie: sessionCookie,
        body: {},
      }),
      { params: Promise.resolve({ postId }) },
    );
    expect(likeRes2.status).toBe(200);

    const likeCount = await db.like.count({ where: { postId } });
    expect(likeCount).toBe(1);

    const unlikeRes = await unlike(
      jsonRequest(`http://localhost/api/posts/${postId}/unlike`, {
        method: "POST",
        cookie: sessionCookie,
        body: {},
      }),
      { params: Promise.resolve({ postId }) },
    );
    expect(unlikeRes.status).toBe(200);

    const likeCountAfter = await db.like.count({ where: { postId } });
    expect(likeCountAfter).toBe(0);

    const replyRes = await reply(
      jsonRequest(`http://localhost/api/posts/${postId}/reply`, {
        method: "POST",
        cookie: sessionCookie,
        body: { content: "reply one" },
      }),
      { params: Promise.resolve({ postId }) },
    );
    expect(replyRes.status).toBe(201);
    const { replyId } = (await replyRes.json()) as { replyId: string };

    const replyToReplyRes = await reply(
      jsonRequest(`http://localhost/api/posts/${replyId}/reply`, {
        method: "POST",
        cookie: sessionCookie,
        body: { content: "nested reply should fail" },
      }),
      { params: Promise.resolve({ postId: replyId }) },
    );
    expect(replyToReplyRes.status).toBe(400);

    const logoutRes = await logout(
      jsonRequest("http://localhost/api/auth/logout", {
        method: "POST",
        cookie: sessionCookie,
        body: {},
      }),
    );
    expect(logoutRes.status).toBe(200);

    const postAfterLogoutRes = await createPost(
      jsonRequest("http://localhost/api/posts", {
        method: "POST",
        cookie: sessionCookie,
        body: { content: "should fail" },
      }),
    );
    expect(postAfterLogoutRes.status).toBe(401);
  });

  test("login rejects invalid password", async () => {
    await signup(
      jsonRequest("http://localhost/api/auth/signup", {
        method: "POST",
        body: { username: "bob", password: "password12345" },
      }),
    );

    const res = await login(
      jsonRequest("http://localhost/api/auth/login", {
        method: "POST",
        body: { username: "bob", password: "wrongpassword000" },
      }),
    );
    expect(res.status).toBe(400);
  });

  test("server enforces post max length", async () => {
    const signupRes = await signup(
      jsonRequest("http://localhost/api/auth/signup", {
        method: "POST",
        body: { username: "charlie", password: "password12345" },
      }),
    );
    const cookie = extractCookie(signupRes.headers.get("set-cookie"));

    const tooLong = "x".repeat(POST_MAX_LENGTH + 1);
    const res = await createPost(
      jsonRequest("http://localhost/api/posts", {
        method: "POST",
        cookie,
        body: { content: tooLong },
      }),
    );
    expect(res.status).toBe(400);
  });
});

