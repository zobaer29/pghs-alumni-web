"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@/lib/models";
import { apiError, apiFetch, apiUrl, parseJsonResponse } from "@/lib/api";
import { confirmAction } from "@/lib/alerts";

export function AdminAccess() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const res = await apiFetch(
          apiUrl(`/api/users?page=${page}&search=${encodeURIComponent(query)}`),
          { signal },
        );
        if (!res.ok) throw new Error("Could not load users.");
        const data = await parseJsonResponse<{
          users: User[];
          pagination: { totalPages: number };
        }>(res);
        if (!signal?.aborted) {
          setUsers(data.users);
          setTotalPages(data.pagination.totalPages);
          setError("");
        }
      } catch (cause) {
        if (!signal?.aborted)
          setError(
            cause instanceof Error ? cause.message : "Could not load users.",
          );
      }
    },
    [page, query],
  );
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void load(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load]);
  async function changeRole(user: User) {
    const role = user.role === "ADMIN" ? "MEMBER" : "ADMIN";
    if (
      !(await confirmAction(
        role === "ADMIN"
          ? "Make administrator?"
          : "Remove administrator access?",
        user.email || user.profile?.fullName || user.id,
      ))
    )
      return;
    setBusy(true);
    try {
      const res = await apiFetch(apiUrl(`/api/users/${user.id}/role`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok)
        throw new Error(
          apiError(await parseJsonResponse<{ message?: unknown }>(res)),
        );
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not update role.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-4 text-slate-200">
      <h3 className="text-lg font-bold">Admin access</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setQuery(search);
        }}
        className="flex gap-3"
      >
        <input
          aria-label="Search users"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or email"
          className="rounded-xl bg-slate-900 p-3"
        />
        <button type="submit">Search</button>
      </form>
      {error && (
        <p role="alert" className="text-rose-300">
          {error}
        </p>
      )}
      {users.map((user) => (
        <article
          key={user.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4"
        >
          <div>
            <p>{user.profile?.fullName || user.email}</p>
            <p className="text-sm text-slate-400">
              {user.email} · {user.role} · {user.status}
            </p>
          </div>
          {user.role !== "SUPER_ADMIN" && (
            <button
              disabled={
                busy || (user.role !== "ADMIN" && user.status !== "APPROVED")
              }
              onClick={() => void changeRole(user)}
              className="rounded-lg border border-white/20 p-2 disabled:opacity-40"
            >
              {user.role === "ADMIN" ? "Remove admin" : "Make admin"}
            </button>
          )}
        </article>
      ))}
      {!users.length && <p>No users found.</p>}
      <div className="flex gap-4">
        <button disabled={page <= 1 || busy} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>Page {page}</span>
        <button
          disabled={page >= totalPages || busy}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}
