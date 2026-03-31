import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-6 text-center shadow-sm ring-1 ring-zinc-900/5">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Not found</h1>
      <p className="text-sm text-zinc-600">That page doesn’t exist.</p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
      >
        Go to feed
      </Link>
    </div>
  );
}

