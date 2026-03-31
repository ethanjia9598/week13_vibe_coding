import { Prisma } from "@prisma/client";

import { db } from "../db";
import { AppError } from "../errors";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../env";
import { decodeCursor, encodeCursor, parseLimit, type TimeIdCursor } from "../pagination";
import { postContentSchema } from "../validation";

export type PostAuthor = { username: string; displayName: string };

export type FeedPost = {
  id: string;
  content: string;
  imagePath: string | null;
  createdAt: Date;
  author: PostAuthor;
  likeCount: number;
  replyCount: number;
  likedByMe: boolean;
};

export type FeedResponse = {
  items: FeedPost[];
  nextCursor: string | null;
};

function mapPostToFeedItem(
  post: {
    id: string;
    content: string;
    imagePath: string | null;
    createdAt: Date;
    author: PostAuthor;
    _count: { likes: number; replies: number };
  },
  likedByMe: boolean,
): FeedPost {
  return {
    id: post.id,
    content: post.content,
    imagePath: post.imagePath,
    createdAt: post.createdAt,
    author: post.author,
    likeCount: post._count.likes,
    replyCount: post._count.replies,
    likedByMe,
  };
}

function buildDescCursorWhere(cursor: TimeIdCursor): Prisma.PostWhereInput {
  return {
    OR: [
      { createdAt: { lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, id: { lt: cursor.id } },
    ],
  };
}

function buildAscCursorWhere(cursor: TimeIdCursor): Prisma.PostWhereInput {
  return {
    OR: [
      { createdAt: { gt: cursor.createdAt } },
      { createdAt: cursor.createdAt, id: { gt: cursor.id } },
    ],
  };
}

export async function createTopLevelPost(input: { authorId: string; content: string }) {
  const content = postContentSchema.parse(input.content);

  const post = await db.post.create({
    data: {
      authorId: input.authorId,
      content,
      createdAt: new Date(),
    },
    select: { id: true },
  });

  return post.id;
}

export async function createReply(input: {
  authorId: string;
  parentPostId: string;
  content: string;
}) {
  const content = postContentSchema.parse(input.content);

  const parent = await db.post.findUnique({
    where: { id: input.parentPostId },
    select: { id: true, replyToPostId: true },
  });

  if (!parent) throw new AppError("NOT_FOUND", "Post not found", { status: 404 });
  if (parent.replyToPostId) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Replies can only be added to top-level posts",
      { status: 400 },
    );
  }

  const reply = await db.post.create({
    data: {
      authorId: input.authorId,
      content,
      replyToPostId: parent.id,
      createdAt: new Date(),
    },
    select: { id: true },
  });

  return reply.id;
}

export async function likePost(input: { userId: string; postId: string }) {
  const exists = await db.post.findUnique({ where: { id: input.postId }, select: { id: true } });
  if (!exists) throw new AppError("NOT_FOUND", "Post not found", { status: 404 });

  await db.like.upsert({
    where: { userId_postId: { userId: input.userId, postId: input.postId } },
    create: { userId: input.userId, postId: input.postId, createdAt: new Date() },
    update: {},
  });
}

export async function unlikePost(input: { userId: string; postId: string }) {
  const exists = await db.post.findUnique({ where: { id: input.postId }, select: { id: true } });
  if (!exists) throw new AppError("NOT_FOUND", "Post not found", { status: 404 });

  await db.like.deleteMany({ where: { userId: input.userId, postId: input.postId } });
}

export async function getFeed(input: {
  viewerUserId?: string | null;
  limit?: number;
  cursor?: string | null;
}): Promise<FeedResponse> {
  const limit = Math.min(input.limit ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const cursor = decodeCursor(input.cursor);

  const where: Prisma.PostWhereInput = { replyToPostId: null };
  if (cursor) Object.assign(where, buildDescCursorWhere(cursor));

  const posts = await db.post.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    select: {
      id: true,
      content: true,
      imagePath: true,
      createdAt: true,
      author: { select: { username: true, displayName: true } },
      _count: { select: { likes: true, replies: true } },
    },
  });

  const hasMore = posts.length > limit;
  const page = hasMore ? posts.slice(0, limit) : posts;

  const likedSet = new Set<string>();
  if (input.viewerUserId && page.length > 0) {
    const likes = await db.like.findMany({
      where: { userId: input.viewerUserId, postId: { in: page.map((p) => p.id) } },
      select: { postId: true },
    });
    for (const like of likes) likedSet.add(like.postId);
  }

  const items = page.map((post) => mapPostToFeedItem(post, likedSet.has(post.id)));
  const nextCursor = hasMore ? encodeCursor({ createdAt: page[page.length - 1]!.createdAt, id: page[page.length - 1]!.id }) : null;

  return { items, nextCursor };
}

export async function getUserPosts(input: {
  username: string;
  viewerUserId?: string | null;
  limit?: number;
  cursor?: string | null;
}): Promise<FeedResponse & { userId: string; displayName: string; bio: string | null; createdAt: Date }> {
  const limit = Math.min(input.limit ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const cursor = decodeCursor(input.cursor);

  const user = await db.user.findUnique({
    where: { username: input.username },
    select: { id: true, username: true, displayName: true, bio: true, createdAt: true },
  });
  if (!user) throw new AppError("NOT_FOUND", "User not found", { status: 404 });

  const where: Prisma.PostWhereInput = { authorId: user.id, replyToPostId: null };
  if (cursor) Object.assign(where, buildDescCursorWhere(cursor));

  const posts = await db.post.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    select: {
      id: true,
      content: true,
      imagePath: true,
      createdAt: true,
      author: { select: { username: true, displayName: true } },
      _count: { select: { likes: true, replies: true } },
    },
  });

  const hasMore = posts.length > limit;
  const page = hasMore ? posts.slice(0, limit) : posts;

  const likedSet = new Set<string>();
  if (input.viewerUserId && page.length > 0) {
    const likes = await db.like.findMany({
      where: { userId: input.viewerUserId, postId: { in: page.map((p) => p.id) } },
      select: { postId: true },
    });
    for (const like of likes) likedSet.add(like.postId);
  }

  const items = page.map((post) => mapPostToFeedItem(post, likedSet.has(post.id)));
  const nextCursor = hasMore ? encodeCursor({ createdAt: page[page.length - 1]!.createdAt, id: page[page.length - 1]!.id }) : null;

  return {
    userId: user.id,
    displayName: user.displayName,
    bio: user.bio,
    createdAt: user.createdAt,
    items,
    nextCursor,
  };
}

export async function getPostDetail(input: { postId: string; viewerUserId?: string | null }) {
  const post = await db.post.findUnique({
    where: { id: input.postId },
    select: {
      id: true,
      content: true,
      imagePath: true,
      createdAt: true,
      replyToPostId: true,
      author: { select: { username: true, displayName: true } },
      _count: { select: { likes: true, replies: true } },
    },
  });
  if (!post) throw new AppError("NOT_FOUND", "Post not found", { status: 404 });

  const likedByMe = input.viewerUserId
    ? (await db.like.findUnique({
        where: { userId_postId: { userId: input.viewerUserId, postId: post.id } },
        select: { postId: true },
      })) != null
    : false;

  const replies =
    post.replyToPostId == null
      ? await db.post.findMany({
          where: { replyToPostId: post.id },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            id: true,
            content: true,
            imagePath: true,
            createdAt: true,
            author: { select: { username: true, displayName: true } },
            _count: { select: { likes: true, replies: true } },
          },
        })
      : [];

  const replyLikedSet = new Set<string>();
  if (input.viewerUserId && replies.length > 0) {
    const likes = await db.like.findMany({
      where: { userId: input.viewerUserId, postId: { in: replies.map((r) => r.id) } },
      select: { postId: true },
    });
    for (const like of likes) replyLikedSet.add(like.postId);
  }

  return {
    post: mapPostToFeedItem(post, likedByMe),
    replies: replies.map((reply) => mapPostToFeedItem(reply, replyLikedSet.has(reply.id))),
    replyToPostId: post.replyToPostId,
  };
}

export async function getReplies(input: {
  postId: string;
  viewerUserId?: string | null;
  limit?: string | null;
  cursor?: string | null;
}) {
  const limit = parseLimit(input.limit, { def: DEFAULT_PAGE_SIZE, max: MAX_PAGE_SIZE });
  const cursor = decodeCursor(input.cursor);

  const where: Prisma.PostWhereInput = { replyToPostId: input.postId };
  if (cursor) Object.assign(where, buildAscCursorWhere(cursor));

  const replies = await db.post.findMany({
    where,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: limit + 1,
    select: {
      id: true,
      content: true,
      imagePath: true,
      createdAt: true,
      author: { select: { username: true, displayName: true } },
      _count: { select: { likes: true, replies: true } },
    },
  });

  const hasMore = replies.length > limit;
  const page = hasMore ? replies.slice(0, limit) : replies;

  const likedSet = new Set<string>();
  if (input.viewerUserId && page.length > 0) {
    const likes = await db.like.findMany({
      where: { userId: input.viewerUserId, postId: { in: page.map((p) => p.id) } },
      select: { postId: true },
    });
    for (const like of likes) likedSet.add(like.postId);
  }

  return {
    items: page.map((reply) => mapPostToFeedItem(reply, likedSet.has(reply.id))),
    nextCursor: hasMore
      ? encodeCursor({ createdAt: page[page.length - 1]!.createdAt, id: page[page.length - 1]!.id })
      : null,
  };
}
