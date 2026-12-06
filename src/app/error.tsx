"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-bold">This page could not be loaded</h1>
      <p>Please try again or refresh the page.</p>
      <button
        onClick={reset}
        className="rounded-xl bg-emerald-700 px-5 py-3 text-white"
      >
        Try again
      </button>
    </main>
  );
}
