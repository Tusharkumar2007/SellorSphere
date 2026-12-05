"use client";

import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

interface ResetPasswordCardProps {
  code?: string;
}

export function ResetPasswordCard({ code }: ResetPasswordCardProps) {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exchanging, setExchanging] = useState(Boolean(code));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!code || !isSupabaseConfigured()) {
      return;
    }

    let active = true;
    const supabase = createClient();
    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error: exchangeError }) => {
        if (!active) return;
        if (exchangeError) {
          setError(
            "Reset link has expired or is invalid. Please request a new password reset."
          );
        }
      })
      .finally(() => {
        if (active) setExchanging(false);
      });

    return () => {
      active = false;
    };
  }, [code]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F1EB] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#E5E0D8] bg-white p-7 shadow-sm sm:p-9">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1F2933]">
                Set New Password
              </h1>
              <p className="mt-1 text-xs text-[#52606D]">
                Enter a new password for your SellorSphere account
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
              <KeyRound className="h-5 w-5" />
            </div>
          </div>

          {exchanging ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-[#F5F1EB] px-4 py-3 text-xs text-[#1F2933]">
              <Loader2 className="h-4 w-4 animate-spin text-[#1B4332]" />
              <span>Verifying your reset link...</span>
            </div>
          ) : success ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F1EB] px-4 py-3 text-xs text-[#1B4332]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Password updated successfully! Redirecting you to the
                  homepage...
                </span>
              </div>
              <Link
                href="/"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143326]"
              >
                Go to Home
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 px-3.5 py-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-medium text-[#1F2933]"
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                  <input
                    id="reset-new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#52606D] transition-colors hover:text-[#1F2933]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-medium text-[#1F2933]"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Password...
                  </>
                ) : (
                  <>
                    Save New Password
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="border-t border-[#E5E0D8] pt-5 text-center text-xs text-[#52606D]">
            Remembered your password?{" "}
            <Link
              href="/auth"
              className="cursor-pointer font-semibold text-[#1B4332] hover:underline"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
