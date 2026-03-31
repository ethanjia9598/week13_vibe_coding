import Link from "next/link";
import { notFound } from "next/navigation";

import { FlashMessage } from "@/components/FlashMessage";
import { PostCard } from "@/components/PostCard";
import { PostComposer } from "@/components/PostComposer";
import { logger } from "@/server/logger";
import { getPostDetail } from "@/server/services/posts";
import { getViewer } from "@/server/viewer-next";

export default async function PostDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ postId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { postId } = await params;
  const sp = await searchParams;
  const viewer = await getViewer();

  let data: Awaited<ReturnType<typeof getPostDetail>>;
  try {
    data = await getPostDetail({ postId, viewerUserId: viewer?.id });
  } catch {
    notFound();
  }

  logger.info(
    {
      event: "post.view",
      postId,
      viewerUserId: viewer?.id ?? null,
    },
    "post view",
  );

  const isTopLevel = data.replyToPostId == null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold text-zinc-700 hover:underline">
          ← Back to feed
        </Link>
      </div>

      <FlashMessage message={sp.error ?? null} />

      <PostCard post={data.post} viewer={viewer} showPostLink={false} />

      <section className="space-y-3">
        <h2 className="text-base font-semibold tracking-tight text-zinc-900">Replies</h2>
        {viewer ? (
          isTopLevel ? (
            <PostComposer
              action={`/api/posts/${postId}/reply`}
              placeholder="Write a reply"
              buttonLabel="Reply"
            />
          ) : (
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-700 shadow-sm ring-1 ring-zinc-900/5">
              Replies to replies are not allowed.
            </div>
          )
        ) : (
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-700 shadow-sm ring-1 ring-zinc-900/5">
            <Link href="/login" className="font-semibold hover:underline">
              Log in
            </Link>{" "}
            to reply.
          </div>
        )}
      </section>

      <div className="space-y-4">
        {data.replies.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-6 text-center text-sm text-zinc-600 shadow-sm ring-1 ring-zinc-900/5">
            No replies yet.
          </div>
        ) : (
          data.replies.map((reply) => <PostCard key={reply.id} post={reply} viewer={viewer} />)
        )}
      </div>
    </div>
  );
}

