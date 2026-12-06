"use client";

import { useRef, useState } from "react";
import { Coffee, Copy, X } from "lucide-react";
import { apiError, apiFetch, apiUrl, parseJsonResponse } from "@/lib/api";

const bkashNumber = "01993192365";

export function DeveloperCoffee() {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [form, setForm] = useState({
    name: "",
    amount: "100",
    transactionId: "",
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await apiFetch(apiUrl("/api/developer-support"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          amount: Number(form.amount),
          transactionId: form.transactionId.trim().toUpperCase(),
        }),
      });
      if (!response.ok) {
        const data = await parseJsonResponse<{
          message?: unknown;
          error?: string;
        }>(response);
        throw new Error(
          response.status === 409
            ? "This transaction ID has already been submitted."
            : apiError(data),
        );
      }
      setSent(true);
      setForm({ name: "", amount: "100", transactionId: "" });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not submit. Please try again.",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-400";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSent(false);
          setError("");
          setCopyStatus("");
          dialog.current?.showModal();
        }}
        className="fixed z-40 inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-amber-400 px-4 py-3 text-xs font-bold text-slate-950 shadow-xl shadow-black/30 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
        style={{
          right: "max(1rem, env(safe-area-inset-right))",
          bottom: "max(1rem, env(safe-area-inset-bottom))",
        }}
        aria-haspopup="dialog"
        aria-controls="developer-coffee-dialog"
      >
        <Coffee className="h-5 w-5" aria-hidden="true" /> Buy developer a coffee
      </button>
      <dialog
        ref={dialog}
        id="developer-coffee-dialog"
        aria-labelledby="developer-coffee-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <Coffee
                className="mb-3 h-8 w-8 text-amber-400"
                aria-hidden="true"
              />
              <h2 id="developer-coffee-title" className="text-xl font-bold">
                Buy developer a coffee
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Enjoying the website? Support the developer with a small coffee
                treat.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close coffee support"
              onClick={() => dialog.current?.close()}
              className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {sent ? (
            <div
              role="status"
              className="rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-5"
            >
              <h3 className="font-bold text-emerald-300">
                Thank you for your support!
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Your transaction ID has been received and is pending manual
                verification.
              </p>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="mt-4 rounded-xl bg-emerald-500 px-5 py-2 font-semibold text-slate-950"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-pink-400/20 bg-pink-400/10 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-pink-300">
                  bKash · Send Money
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-2xl font-bold tracking-wide">
                    {bkashNumber}
                  </span>
                  <button
                    type="button"
                    aria-label="Copy bKash number"
                    className="rounded-lg p-2 hover:bg-white/10"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(bkashNumber);
                        setCopyStatus("Number copied.");
                      } catch {
                        setCopyStatus("Please copy the number manually.");
                      }
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <p role="status" className="mt-1 text-xs text-pink-200">
                  {copyStatus || "Personal support for the developer."}
                </p>
              </div>
              <p className="my-4 text-sm leading-relaxed text-slate-300">
                Open bKash, choose <strong>Send Money</strong>, and send your
                preferred amount to the number above. Then submit the
                transaction ID from your receipt.
              </p>
              <form onSubmit={submit} className="space-y-4">
                <label className="block text-sm">
                  Your name
                  <input
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm">
                  Amount sent (BDT)
                  <input
                    type="number"
                    inputMode="numeric"
                    required
                    min={1}
                    max={100000}
                    step={1}
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm">
                  bKash transaction ID
                  <input
                    required
                    pattern="[A-Za-z0-9]{10}"
                    minLength={10}
                    maxLength={10}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="10-character transaction ID"
                    value={form.transactionId}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        transactionId: e.target.value.toUpperCase(),
                      })
                    }
                    className={inputClass}
                  />
                </label>
                {error && (
                  <p role="alert" className="text-sm text-rose-300">
                    {error}
                  </p>
                )}
                <button
                  disabled={busy}
                  type="submit"
                  className="w-full rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                >
                  {busy ? "Submitting…" : "Submit transaction ID"}
                </button>
                <p className="text-xs leading-relaxed text-slate-400">
                  Submit only after sending money. Confirmation is checked
                  manually. Never share your bKash PIN or OTP.
                </p>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
