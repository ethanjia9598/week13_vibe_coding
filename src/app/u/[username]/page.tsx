import Link from "next/link";
import { notFound } from "next/navigation";

import { FlashMessage } from "@/components/FlashMessage";
import { PostCard } from "@/components/PostCard";
import { logger } from "@/server/logger";
import { getUserPosts } from "@/server/services/posts";
import { getViewer } from "@/server/viewer-next";

function formatJoinDate(date: Date) {
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long" }).format(date);
}

export default async function UserProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ cursor?: string; error?: string }>;
}) {
  const { username: usernameParam } = await params;
  const username = decodeURIComponent(usernameParam);
  const sp = await searchParams;
  const viewer = await getViewer();

  let data: Awaited<ReturnType<typeof getUserPosts>>;
  try {
    data = await getUserPosts({
      username,
      viewerUserId: viewer?.id,
      cursor: sp.cursor,
    });
  } catch {
    notFound();
  }

  logger.info(
    {
      event: "profile.view",
      username,
      viewerUserId: viewer?.id ?? null,
    },
    "profile view",
  );

  const isMe = viewer?.username === username;

  return (
    <div className="space-y-6">
      <FlashMessage message={sp.error ?? null} />

      <section className="rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-sm ring-1 ring-zinc-900/5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-zinc-900">{data.displayName}</h1>
            <p className="mt-1 text-sm text-zinc-600">@{username}</p>
          </div>
          {isMe ? (
            <Link
              href="/settings/profile"
              className="shrink-0 rounded-full border border-zinc-200/70 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm ring-1 ring-zinc-900/5 hover:bg-zinc-50"
            >
              Edit profile
            </Link>
          ) : null}
        </div>

        {data.bio ? <p className="mt-4 whitespace-pre-wrap text-sm text-zinc-700">{data.bio}</p> : null}

        <p className="mt-4 text-xs text-zinc-500">Joined {formatJoinDate(data.createdAt)}</p>
      </section>

      <div className="space-y-4">
        {data.items.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-6 text-center text-sm text-zinc-600 shadow-sm ring-1 ring-zinc-900/5">
            No posts yet.
          </div>
        ) : (
          data.items.map((post) => <PostCard key={post.id} post={post} viewer={viewer} />)
        )}
      </div>

      {data.nextCursor ? (
        <div className="flex justify-end">
          <Link
            href={`/u/${encodeURIComponent(username)}?cursor=${encodeURIComponent(data.nextCursor)}`}
            className="rounded-full border border-zinc-200/70 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm ring-1 ring-zinc-900/5 hover:bg-zinc-50"
          >
            Older →
          </Link>
        </div>
      ) : null}
    </div>
  );
}

