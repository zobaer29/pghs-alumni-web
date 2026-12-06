"use client";

import React, { useState } from "react";
import { CheckCircle, Mail, Send, Sparkles } from "lucide-react";
import { apiFetch, apiUrl, apiError, parseJsonResponse } from "@/lib/api";

export const GuestMessageSection: React.FC = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setErrorMessage("");
    try {
      const response = await apiFetch(apiUrl("/api/guest-messages"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        const data = await parseJsonResponse<{
          message?: unknown;
          error?: string;
        }>(response);
        throw new Error(
          apiError(data, "Could not send your message. Please try again."),
        );
      }
      setForm({ name: "", email: "", message: "" });
      setStatus("sent");
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.name !== "TypeError"
          ? error.message
          : "Could not reach the server. Please check your connection and try again.",
      );
      setStatus("error");
    }
  };

  return (
    <section className="site-container py-16">
      <div className="relative overflow-hidden grid gap-10 lg:grid-cols-[0.8fr_1.2fr] items-start rounded-3xl border border-white/10 bg-slate-900/80 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -top-24 -left-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-[90px] pointer-events-none" />
        <div className="relative">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5 shadow-[0_0_28px_rgba(16,185,129,0.12)]">
            <Mail className="w-6 h-6" />
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-bold mb-3">
            Visitor & Alumni Support
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Have a Question?
          </h2>
          <h3 className="mt-1 text-base sm:text-lg font-semibold text-slate-200">
            Message the PGHS Alumni Admin Panel
          </h3>
          <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Have an inquiry about batch records, upcoming school reunions,
            alumni membership verification, or school development initiatives?
            Send us a message and our team will get back to you promptly.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            We usually respond within 24 to 48 hours.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-slate-300 block">
              Your Full Name
              <input
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400 focus:bg-slate-950/90"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-slate-300 block">
              Email Address
              <input
                required
                type="email"
                maxLength={160}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400 focus:bg-slate-950/90"
              />
            </label>
          </div>
          <label className="block space-y-1.5 text-xs font-semibold text-slate-300">
            Your Message or Inquiry
            <textarea
              required
              minLength={5}
              maxLength={5000}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us how we can help..."
              rows={4}
              className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400 focus:bg-slate-950/90"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p
              role="status"
              className={`text-xs ${
                status === "error"
                  ? "text-rose-400"
                  : status === "sent"
                    ? "text-emerald-300 font-semibold"
                    : "text-slate-400"
              }`}
            >
              {status === "sent"
                ? "Message received. Our admin team will respond to your email soon."
                : status === "error"
                  ? errorMessage
                  : "All communications are kept strictly confidential."}
            </p>
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />{" "}
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>
          </div>
          {status === "sent" && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 pt-2">
              <CheckCircle className="w-4 h-4" /> Message sent successfully!
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
