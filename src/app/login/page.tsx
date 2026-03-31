import Link from "next/link";

import { FlashMessage } from "@/components/FlashMessage";

function LoginImageCollage() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-64 w-full max-w-md lg:h-[26rem]">
      <div className="absolute left-0 top-10 w-40 -rotate-6 lg:w-48">
        <div className="overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-sm ring-1 ring-zinc-900/5">
          <img
            src="/seed-images/forest-bridge.png"
            alt=""
            className="h-44 w-full object-cover lg:h-52"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="absolute right-0 top-2 w-44 rotate-6 lg:w-56">
        <div className="overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-sm ring-1 ring-zinc-900/5">
          <img
            src="/seed-images/ocean-sunrise.png"
            alt=""
            className="h-48 w-full object-cover lg:h-60"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="absolute bottom-0 left-10 w-56 rotate-2 lg:left-14 lg:w-72">
        <div className="overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-sm ring-1 ring-zinc-900/5">
          <img
            src="/seed-images/laptop-desk.png"
            alt=""
            className="h-40 w-full object-cover lg:h-48"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="absolute bottom-8 right-16 w-28 -rotate-3 lg:bottom-12 lg:right-20 lg:w-36">
        <div className="overflow-hidden rounded-2xl border border-zinc-200/70 bg-white shadow-sm ring-1 ring-zinc-900/5">
          <img
            src="/seed-images/photo-camera.png"
            alt=""
            className="h-28 w-full object-cover lg:h-36"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
      <div className="order-first lg:order-none">
        <LoginImageCollage />
      </div>

      <div className="mx-auto max-w-md space-y-6 lg:mx-0">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Log in</h1>
          <p className="mt-1 text-sm text-zinc-600">Welcome back.</p>
        </div>

        <FlashMessage message={sp.error ?? null} />

        <form
          action="/api/auth/login"
          method="post"
          className="rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-sm ring-1 ring-zinc-900/5"
        >
          <label className="block text-sm font-semibold text-zinc-900" htmlFor="username">
            Username (can be an email)
          </label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
          />

          <label className="mt-4 block text-sm font-semibold text-zinc-900" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
          />

          <button
            type="submit"
            className="mt-6 w-full rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Log in
          </button>
        </form>

        <p className="text-sm text-zinc-600">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-zinc-900 hover:underline">
            Create an account
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

