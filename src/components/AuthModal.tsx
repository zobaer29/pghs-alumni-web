"use client";

import type { AuthResponse } from "@/lib/models";
import React, { useState } from "react";
import { X, Lock, Mail, User as UserIcon, GraduationCap } from "lucide-react";
import {
  apiFetch as fetch,
  apiUrl,
  apiError,
  parseJsonResponse,
} from "@/lib/api";

interface AuthModalProps {
  isOpen: boolean;
  mode: "login" | "register";
  onClose: () => void;
  onSuccess: (userData: AuthResponse) => void;
  onSwitchMode: (mode: "login" | "register") => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  mode,
  onClose,
  onSuccess,
  onSwitchMode,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [batchYear, setBatchYear] = useState<number>(2015);
  const [rollNumber, setRollNumber] = useState("");
  const [phone] = useState("");
  const [occupation] = useState("");
  const [organization] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMessage(null);

    const endpoint =
      mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { email, password }
        : {
            email,
            password,
            fullName,
            batchYear: Number(batchYear),
            rollNumber: rollNumber || undefined,
            phone: phone || undefined,
            occupation: occupation || undefined,
            organization: organization || undefined,
          };

    try {
      const res = await fetch(apiUrl(endpoint), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await parseJsonResponse<AuthResponse>(res);

      if (res.ok) {
        if (mode === "register") {
          setSuccessMessage(
            data.message ||
              "Registration received. You can log in while awaiting approval.",
          );
          setPassword("");
          onSwitchMode("login");
          return;
        }
        // Confirm that the browser accepted the HttpOnly session cookie.
        const sessionResponse = await fetch(apiUrl("/api/auth/me"), {
          cache: "no-store",
        });
        if (!sessionResponse.ok) {
          setErrorMsg(
            sessionResponse.status === 401
              ? "Your browser did not retain the login cookie. Allow cookies for localhost and use the same hostname for the website and API."
              : "Login could not be confirmed. Please try again when the server is available.",
          );
          return;
        }
        const session = await parseJsonResponse<AuthResponse>(sessionResponse);
        if (!session.user?.id) throw new Error("Invalid session response");
        onSuccess(session);
        onClose();
      } else {
        setErrorMsg(apiError(data));
      }
    } catch {
      setErrorMsg("API server is unavailable. Please try again shortly.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-3 text-white shadow-lg shadow-emerald-500/20">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-extrabold text-white">
            {mode === "login"
              ? "Login to Alumni Portal"
              : "Membership Registration"}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {mode === "login"
              ? "Enter your registered email address and password"
              : "Dedicated community network for students and alumni of Pirojpur Govt. High School"}
          </p>
        </div>

        {successMessage && (
          <p role="status" className="mb-4 text-sm text-emerald-300">
            {successMessage}
          </p>
        )}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name..."
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    SSC Batch Year *
                  </label>
                  <select
                    value={batchYear}
                    onChange={(e) => setBatchYear(Number(e.target.value))}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    {Array.from({ length: 60 }, (_, i) => 2025 - i).map(
                      (yr) => (
                        <option key={yr} value={yr}>
                          Batch {yr}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Roll Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. 104052"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all mt-2"
          >
            {isLoading
              ? "Processing..."
              : mode === "login"
                ? "Login"
                : "Submit Registration"}
          </button>
        </form>

        {/* Switch mode */}
        <div className="text-center mt-6 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
          {mode === "login" ? (
            <p>
              Don&apos;t have an account?{" "}
              <button
                onClick={() => onSwitchMode("register")}
                className="text-emerald-400 font-bold hover:underline"
              >
                Create a new account
              </button>
            </p>
          ) : (
            <p>
              Already registered?{" "}
              <button
                onClick={() => onSwitchMode("login")}
                className="text-emerald-400 font-bold hover:underline"
              >
                Login directly
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
