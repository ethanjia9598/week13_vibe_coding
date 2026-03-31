import Link from "next/link";
import { redirect } from "next/navigation";

import { FlashMessage } from "@/components/FlashMessage";
import { getViewer } from "@/server/viewer-next";

export default async function ProfileSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Profile settings</h1>
        <p className="mt-1 text-sm text-zinc-600">Update your public profile.</p>
      </div>

      <FlashMessage message={sp.error ?? null} />

      <form
        action="/api/users/me"
        method="post"
        className="rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-sm ring-1 ring-zinc-900/5"
      >
        <div className="text-sm text-zinc-600">
          Username:{" "}
          <Link href={`/u/${viewer.username}`} className="font-semibold text-zinc-900 hover:underline">
            @{viewer.username}
          </Link>
        </div>

        <label className="mt-4 block text-sm font-semibold text-zinc-900" htmlFor="displayName">
          Display name
        </label>
        <input
          id="displayName"
          name="displayName"
          required
          defaultValue={viewer.displayName}
          className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        />

        <label className="mt-4 block text-sm font-semibold text-zinc-900" htmlFor="bio">
          Bio (optional)
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          defaultValue={viewer.bio ?? ""}
          className="mt-2 w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        />
        <p className="mt-1 text-xs text-zinc-500">Max 160 characters.</p>

        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Save
        </button>
      </form>

      <form action="/api/auth/logout" method="post">
        <button
          type="submit"
          className="w-full rounded-full border border-zinc-200/70 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm ring-1 ring-zinc-900/5 hover:bg-zinc-50"
        >
          Log out
        </button>
      </form>
    </div>
  );
}

