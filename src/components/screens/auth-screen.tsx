"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { LokalhostLogo } from "@/components/lokalhost-logo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function AuthScreen() {
  const { login, signup, requestPasswordReset } = useAppStore();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [rt, setRt] = useState("RT 03");
  const [email, setEmail] = useState("muqtada@ngijon.desa.id");
  const [password, setPassword] = useState("wargangijon");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Mohon isi email dan password.");
      return;
    }
    setSubmitting(true);
    try {
      if (mode === "signup") {
        if (!name.trim()) {
          setError("Mohon isi nama lengkap.");
          return;
        }
        const res = await signup(name, email, password, rt);
        if (res.error) setError(res.error);
      } else {
        const res = await login(email, password);
        if (res.error) setError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async () => {
    await requestPasswordReset(email);
    setForgotSent(true);
  };

  return (
    <div className="flex flex-1 flex-col justify-center bg-[#E7F9EE] px-6 py-10">
      <div className="mx-auto flex w-full max-w-sm flex-col items-center">
        <LokalhostLogo className="mb-5 h-16 w-16 text-slate-700" />
        <h1 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">
          {mode === "login" ? "Login" : "Daftar Warga"}
        </h1>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {mode === "signup" && (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Siti Aminah"
                  className="h-12 w-full rounded-xl border border-[#22C55E] bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  Unit RT
                </label>
                <select
                  value={rt}
                  onChange={(e) => setRt(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[#22C55E] bg-white px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
                >
                  <option value="RT 01">Ngijon RT 01</option>
                  <option value="RT 02">Ngijon RT 02</option>
                  <option value="RT 03">Ngijon RT 03</option>
                  <option value="RT 04">Ngijon RT 04</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="h-12 w-full rounded-xl border border-[#22C55E] bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-800">
                Password
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => {
                    setForgotSent(false);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-semibold text-[#00B944] hover:underline"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="h-12 w-full rounded-xl border border-[#22C55E] bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B944]/30"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 h-12 w-full rounded-xl bg-[#00B944] text-base font-bold text-white shadow-sm transition-colors hover:bg-[#00A23B] active:scale-[0.99] disabled:opacity-60"
          >
            {submitting
              ? "Memproses..."
              : mode === "login"
                ? "Sign in"
                : "Sign up"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs font-medium text-slate-800">
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("signup");
                }}
                className="font-bold text-[#00B944] hover:underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("login");
                }}
                className="font-bold text-[#00B944] hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-xs rounded-2xl">
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              {forgotSent
                ? `Tautan pemulihan telah dikirim ke ${email}.`
                : "Masukkan email warga Anda untuk menerima tautan reset password."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex justify-end gap-2">
            {!forgotSent ? (
              <Button
                type="button"
                className="bg-[#00B944] hover:bg-[#00A23B]"
                onClick={handleForgot}
              >
                Kirim Tautan
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => setForgotOpen(false)}
              >
                Tutup
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
