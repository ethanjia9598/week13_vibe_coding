import Link from "next/link";

import type { PublicUser } from "@/server/services/auth";
import type { FeedPost } from "@/server/services/posts";

function formatTimestamp(date: Date) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function PostCard({
  post,
  viewer,
  showPostLink = true,
}: {
  post: FeedPost;
  viewer: PublicUser | null;
  showPostLink?: boolean;
}) {
  const likeAction = post.likedByMe ? "unlike" : "like";

  return (
    <article className="rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm ring-1 ring-zinc-900/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={`/u/${post.author.username}`}
              className="truncate font-semibold text-zinc-900 hover:underline"
            >
              {post.author.displayName}
            </Link>
            <span className="truncate text-sm text-zinc-500">@{post.author.username}</span>
            <span className="text-zinc-300">·</span>
            <time className="text-sm text-zinc-500" dateTime={post.createdAt.toISOString()}>
              {formatTimestamp(post.createdAt)}
            </time>
          </div>
          {showPostLink ? (
            <>
              <Link
                href={`/post/${post.id}`}
                className="mt-3 block whitespace-pre-wrap text-sm leading-relaxed text-zinc-900"
              >
                {post.content}
              </Link>
              {post.imagePath ? (
                <Link
                  href={`/post/${post.id}`}
                  className="mt-4 block overflow-hidden rounded-2xl border border-zinc-200 bg-white"
                >
                  <img
                    src={post.imagePath}
                    alt="Attached image"
                    className="h-auto w-full"
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-900">
                {post.content}
              </p>
              {post.imagePath ? (
                <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                  <img
                    src={post.imagePath}
                    alt="Attached image"
                    className="h-auto w-full"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-3 text-zinc-600">
          {viewer ? (
            <form action={`/api/posts/${post.id}/${likeAction}`} method="post">
              <button
                type="submit"
                className={`rounded-full px-3 py-1.5 hover:bg-zinc-100 ${
                  post.likedByMe ? "text-zinc-900" : "text-zinc-600"
                }`}
              >
                {post.likedByMe ? "Unlike" : "Like"} · {post.likeCount}
              </button>
            </form>
          ) : (
            <Link href="/login" className="rounded-full px-3 py-1.5 hover:bg-zinc-100">
              Like · {post.likeCount}
            </Link>
          )}

          <Link href={`/post/${post.id}`} className="rounded-full px-3 py-1.5 hover:bg-zinc-100">
            Replies · {post.replyCount}
          </Link>
        </div>

        <Link
          href={`/post/${post.id}`}
          className="rounded-full px-3 py-1.5 text-zinc-600 hover:bg-zinc-100"
        >
          View
        </Link>
      </div>
    </article>
  );
}

