export function FlashMessage({ message }: { message: string | null | undefined }) {
  if (!message) return null;

  return (
    <div className="mb-4 rounded-2xl border border-red-200/70 bg-red-50 px-4 py-3 text-sm text-red-950 shadow-sm ring-1 ring-red-900/5">
      {message}
    </div>
  );
}

