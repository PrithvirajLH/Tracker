"use client";

type ErrorBannerProps = {
  error: string;
  onRetry: () => void;
};

export function ErrorBanner({ error, onRetry }: ErrorBannerProps) {
  return (
    <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
      <p className="font-medium">Supabase error</p>
      <p className="mt-1">{error}</p>
      <p className="mt-2 text-xs text-red-200/80">
        Checklist: (1) Use the <strong>anon public</strong> key (JWT starting with eyJ) from Supabase → Settings → API. (2) Run the SQL in{" "}
        <code className="rounded bg-red-500/20 px-1">supabase/migrations/</code> in the Supabase SQL Editor. (3) Restart{" "}
        <code className="rounded bg-red-500/20 px-1">npm run dev</code> after changing .env.local.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 font-medium underline"
      >
        Retry
      </button>
    </div>
  );
}
