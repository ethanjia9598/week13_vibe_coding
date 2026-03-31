import { POST_MAX_LENGTH } from "@/server/env";

export function PostComposer({
  action,
  redirectTo,
  placeholder,
  buttonLabel,
}: {
  action: string;
  redirectTo?: string;
  placeholder: string;
  buttonLabel: string;
}) {
  return (
    <form
      action={action}
      method="post"
      className="rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm ring-1 ring-zinc-900/5"
    >
      {redirectTo ? <input type="hidden" name="redirect" value={redirectTo} /> : null}
      <label className="block text-sm font-semibold text-zinc-900" htmlFor="content">
        {placeholder}
      </label>
      <textarea
        id="content"
        name="content"
        required
        maxLength={POST_MAX_LENGTH}
        rows={3}
        className="mt-2 w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm leading-relaxed text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
        placeholder={`Up to ${POST_MAX_LENGTH} characters`}
      />
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-zinc-500">{POST_MAX_LENGTH} character max</p>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          {buttonLabel}
        </button>
      </div>
    </form>
  );
}

