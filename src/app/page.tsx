import Link from "next/link";

import { FlashMessage } from "@/components/FlashMessage";
import { PostCard } from "@/components/PostCard";
import { PostComposer } from "@/components/PostComposer";
import { getFeed } from "@/server/services/posts";
import { getViewer } from "@/server/viewer-next";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const viewer = await getViewer();
  const feed = await getFeed({ viewerUserId: viewer?.id, cursor: sp.cursor });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Global feed</h1>
          <p className="mt-1 text-sm text-zinc-600">All posts from all users, newest first.</p>
        </div>
        {viewer ? null : (
          <Link
            href="/signup"
            className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Post something
          </Link>
        )}
      </div>

      <FlashMessage message={sp.error ?? null} />

      {viewer ? (
        <PostComposer action="/api/posts" placeholder="Write a new post" buttonLabel="Post" />
      ) : (
        <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 text-sm text-zinc-700 shadow-sm ring-1 ring-zinc-900/5">
          <Link href="/login" className="font-semibold hover:underline">
            Log in
          </Link>{" "}
          to post, like, and reply.
        </div>
      )}

      <div className="space-y-4">
        {feed.items.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-8 text-center text-sm text-zinc-600 shadow-sm ring-1 ring-zinc-900/5">
            No posts yet.
          </div>
        ) : (
          feed.items.map((post) => <PostCard key={post.id} post={post} viewer={viewer} />)
        )}
      </div>

      {feed.nextCursor ? (
        <div className="flex justify-end">
          <Link
            href={`/?cursor=${encodeURIComponent(feed.nextCursor)}`}
            className="rounded-full border border-zinc-200/70 bg-white px-5 py-2 text-sm font-semibold text-zinc-900 shadow-sm ring-1 ring-zinc-900/5 hover:bg-zinc-50"
          >
            Older →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
