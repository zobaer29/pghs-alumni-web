"use client";

import { useCallback, useEffect, useState } from "react";
import { apiError, apiFetch, apiUrl, parseJsonResponse } from "@/lib/api";

type Support = {
  id: string;
  name: string;
  amount: number;
  transactionId: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  createdAt: string;
};

export function DeveloperSupportAdmin() {
  const [summary, setSummary] = useState<
    { status: string; amount: number; count: number }[]
  >([]);
  const [records, setRecords] = useState<Support[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const res = await apiFetch(
          apiUrl(`/api/developer-support?page=${page}&limit=20`),
          { signal },
        );
        if (!res.ok) throw new Error("Could not load coffee contributions.");
        const data = await parseJsonResponse<Support[]>(res);
        if (!signal?.aborted) {
          const summaryResponse = await apiFetch(
            apiUrl("/api/developer-support/summary"),
            { signal },
          );
          if (!summaryResponse.ok) throw new Error("Could not load totals.");
          const totals =
            await parseJsonResponse<
              { status: string; amount: number; count: number }[]
            >(summaryResponse);
          if (signal?.aborted) return;
          setSummary(totals);
          setRecords(data);
          setError("");
        }
      } catch (cause) {
        if (!signal?.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load contributions.",
          );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page],
  );
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void load(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load]);

  async function review(id: string, status: Support["status"]) {
    setBusy(true);
    setError("");
    try {
      const res = await apiFetch(apiUrl(`/api/developer-support/${id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok)
        throw new Error(
          apiError(await parseJsonResponse<{ message?: unknown }>(res)),
        );
      setRecords((rows) => rows.filter((row) => row.id !== id));
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not update contribution.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">
            Developer coffee contributions
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Check the bKash receipt for 01993192365 before verifying an amount
            and transaction ID.
          </p>
        </div>
        <button
          type="button"
          disabled={loading || busy}
          onClick={() => {
            setLoading(true);
            void load();
          }}
          className="rounded-xl border border-white/15 px-4 py-2 text-sm disabled:opacity-50"
        >
          Refresh
        </button>
      </div>
      <div className="flex flex-wrap gap-4">
        {["VERIFIED", "PENDING"].map((status) => {
          const total = summary.find((item) => item.status === status);
          return (
            <div key={status} className="rounded-xl border border-white/10 p-4">
              <p>
                {status === "VERIFIED"
                  ? "Verified total"
                  : status === "PENDING"
                    ? "Pending verification"
                    : "Rejected"}
              </p>
              <p className="text-xl font-bold">
                ৳{(total?.amount || 0).toLocaleString("en-BD")}
              </p>
              <p className="text-sm text-slate-400">
                {total?.count || 0} contributions
              </p>
            </div>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-300">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="text-slate-400">
          Loading contributions…
        </p>
      ) : (
        <>
          {!records.length && (
            <p className="text-slate-400">No contributions on this page.</p>
          )}
          {records.map((record) => (
            <article
              key={record.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-5"
            >
              <div className="min-w-0">
                <p className="break-words font-semibold text-white">
                  {record.name} · ৳{record.amount.toLocaleString("en-BD")}
                </p>
                <p className="mt-1 font-mono text-sm text-amber-300">
                  {record.transactionId}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {new Date(record.createdAt).toLocaleString()} ·{" "}
                  {record.status}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {record.status === "VERIFIED" && (
                  <span className="text-sm font-semibold text-emerald-300">
                    Verified · History
                  </span>
                )}
                {record.status === "PENDING" &&
                  (["VERIFIED", "REJECTED"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={busy}
                      onClick={() => void review(record.id, status)}
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-50"
                    >
                      {status === "VERIFIED" ? "Verify" : "Reject"}
                    </button>
                  ))}
              </div>
            </article>
          ))}
          <div className="flex items-center justify-end gap-4 text-sm">
            <button
              disabled={page === 1 || busy}
              onClick={() => {
                setLoading(true);
                setPage((value) => value - 1);
              }}
              className="disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button
              disabled={records.length < 20 || busy}
              onClick={() => {
                setLoading(true);
                setPage((value) => value + 1);
              }}
              className="disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}
