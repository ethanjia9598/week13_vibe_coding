import Link from "next/link";

import { FlashMessage } from "@/components/FlashMessage";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Create account</h1>
        <p className="mt-1 text-sm text-zinc-600">Join the global feed.</p>
      </div>

      <FlashMessage message={sp.error ?? null} />

      <form
        action="/api/auth/signup"
        method="post"
        className="rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-sm ring-1 ring-zinc-900/5"
      >
        <label className="block text-sm font-semibold text-zinc-900" htmlFor="username">
          Username
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          required
          className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        />
        <p className="mt-1 text-xs text-zinc-500">
          3–50 chars. Letters, numbers, and _ @ . + -
        </p>

        <label className="mt-4 block text-sm font-semibold text-zinc-900" htmlFor="displayName">
          Display name (optional)
        </label>
        <input
          id="displayName"
          name="displayName"
          className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        />

        <label className="mt-4 block text-sm font-semibold text-zinc-900" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={9}
          className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        />
        <p className="mt-1 text-xs text-zinc-500">Minimum 9 characters.</p>

        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Sign up
        </button>
      </form>

      <p className="text-sm text-zinc-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-zinc-900 hover:underline">
          Log in
        </Link>
        .
      </p>
    </div>
  );
}

