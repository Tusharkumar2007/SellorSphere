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
  Mail,
  Phone,
  User,
  UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

interface AuthSplitViewProps {
  nextPath: string;
  initialError?: string;
}

type AuthMode = "login" | "signup";
type LoginMethod = "password" | "otp";

export function AuthSplitView({ nextPath, initialError }: AuthSplitViewProps) {
  const router = useRouter();
  const safeNext = nextPath.startsWith("/") ? nextPath : "/";

  const [authMode, setAuthMode] = useState<AuthMode>("login");

  // Login State
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("password");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(
    initialError === "auth_callback_failed"
      ? "Authentication link expired or invalid. Please sign in again."
      : null
  );
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  // Sign Up State
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupMessage, setSignupMessage] = useState<string | null>(null);

  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setLoginError(null);
    setLoginMessage(null);
    setSignupError(null);
    setSignupMessage(null);
  };

  const handlePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginMessage(null);

    if (!isSupabaseConfigured()) {
      setLoginError(
        "Supabase environment variables are missing. Add them to .env.local first."
      );
      return;
    }

    setLoginLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Failed to sign in."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoginError(null);
    setLoginMessage(null);

    if (!isSupabaseConfigured()) {
      setLoginError(
        "Supabase environment variables are missing. Add them to .env.local first."
      );
      return;
    }

    const email = loginEmail.trim();
    if (!email) {
      setLoginError("Please enter your email address above first.");
      return;
    }

    setResetLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      setLoginMessage(
        `Password reset link sent to ${email}. Check your inbox to set a new password.`
      );
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Failed to send reset link."
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginMessage(null);

    if (!isSupabaseConfigured()) {
      setLoginError(
        "Supabase environment variables are missing. Add them to .env.local first."
      );
      return;
    }

    setLoginLoading(true);
    try {
      const supabase = createClient();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.signInWithOtp({
        email: loginEmail.trim(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: origin
            ? `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
            : undefined,
        },
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      setOtpSent(true);
      setLoginMessage(
        "We sent an OTP / sign-in link to your email. Enter the 6-digit code below or open the link in your inbox."
      );
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Failed to send Email OTP."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginMessage(null);

    if (!isSupabaseConfigured()) return;

    setLoginLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email: loginEmail.trim(),
        token: otpCode.trim(),
        type: "email",
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "OTP verification failed."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setSignupMessage(null);

    if (!isSupabaseConfigured()) {
      setSignupError(
        "Supabase environment variables are missing. Add them to .env.local first."
      );
      return;
    }

    if (signupPassword.length < 6) {
      setSignupError("Password must be at least 6 characters long.");
      return;
    }

    setSignupLoading(true);
    try {
      const supabase = createClient();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const trimmedName = fullName.trim();
      const trimmedEmail = signupEmail.trim();
      const trimmedPhone = phone.trim();

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: signupPassword,
        options: {
          emailRedirectTo: origin
            ? `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
            : undefined,
          data: {
            full_name: trimmedName,
            phone: trimmedPhone,
          },
        },
      });

      if (error) {
        setSignupError(error.message);
        return;
      }

      if (data.session && data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          email: trimmedEmail,
          full_name: trimmedName,
          phone: trimmedPhone,
          updated_at: new Date().toISOString(),
        });

        router.push(safeNext);
        router.refresh();
        return;
      }

      setSignupMessage(
        "Account created! Check your email inbox to verify your address before logging in."
      );
      setFullName("");
      setSignupEmail("");
      setPhone("");
      setSignupPassword("");
    } catch (err) {
      setSignupError(
        err instanceof Error ? err.message : "Failed to create account."
      );
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F1EB] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl border border-[#E5E0D8] bg-white p-7 shadow-sm sm:p-9">
          {authMode === "login" ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#1F2933]">
                    Welcome Back
                  </h1>
                  <p className="mt-1 text-xs text-[#52606D]">
                    Login to enroll in workshops &amp; access courses
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                  <KeyRound className="h-5 w-5" />
                </div>
              </div>

              {/* Login Method Switcher */}
              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#F5F1EB] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("password");
                    setLoginError(null);
                    setLoginMessage(null);
                  }}
                  className={`cursor-pointer rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-200 ${
                    loginMethod === "password"
                      ? "bg-[#1B4332] text-white"
                      : "text-[#52606D] hover:text-[#1F2933]"
                  }`}
                >
                  Email + Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod("otp");
                    setLoginError(null);
                    setLoginMessage(null);
                  }}
                  className={`cursor-pointer rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-200 ${
                    loginMethod === "otp"
                      ? "bg-[#1B4332] text-white"
                      : "text-[#52606D] hover:text-[#1F2933]"
                  }`}
                >
                  Email OTP
                </button>
              </div>

              {loginError && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 px-3.5 py-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              {loginMessage && (
                <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F1EB] px-3.5 py-3 text-xs text-[#1B4332]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{loginMessage}</span>
                </div>
              )}

              {loginMethod === "password" ? (
                <form onSubmit={handlePasswordLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-medium text-[#1F2933]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                      <input
                        id="login-email"
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@brand.in"
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={resetLoading}
                        className="cursor-pointer text-xs font-semibold text-[#1B4332] transition-opacity hover:underline disabled:opacity-50"
                      >
                        {resetLoading ? "Sending link..." : "Forgot Password?"}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                      <input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#52606D] transition-colors hover:text-[#1F2933]"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loginLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      <>
                        Login
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="otp-email"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Registered Email Address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                        <input
                          id="otp-email"
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="you@brand.in"
                          className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loginLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending OTP...
                        </>
                      ) : (
                        <>
                          {otpSent ? "Resend Email OTP" : "Send Email OTP"}
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>

                  {otpSent && (
                    <form
                      onSubmit={handleVerifyOtp}
                      className="space-y-3 border-t border-[#E5E0D8] pt-4"
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor="otp-code"
                          className="block text-xs font-medium text-[#1F2933]"
                        >
                          Enter 6-Digit Email OTP
                        </label>
                        <input
                          id="otp-code"
                          type="text"
                          inputMode="numeric"
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          className="w-full rounded-xl border border-[#D9D4CC] bg-white px-4 py-2.5 text-center font-mono text-base tracking-[0.35em] text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loginLoading || !otpCode.trim()}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1B4332] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B4332] transition-colors duration-200 hover:bg-[#F5F1EB] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Verify OTP &amp; Login
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Toggle to Sign Up */}
              <div className="border-t border-[#E5E0D8] pt-5 text-center text-xs text-[#52606D]">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="cursor-pointer font-semibold text-[#1B4332] hover:underline"
                >
                  Sign Up
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#1F2933]">
                    Create Account
                  </h1>
                  <p className="mt-1 text-xs text-[#52606D]">
                    Sign up to enroll in workshops &amp; access courses
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                  <UserPlus className="h-5 w-5" />
                </div>
              </div>

              {signupError && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 px-3.5 py-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{signupError}</span>
                </div>
              )}

              {signupMessage && (
                <div className="flex items-start gap-2.5 rounded-xl bg-[#F5F1EB] px-3.5 py-3 text-xs text-[#1B4332]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{signupMessage}</span>
                </div>
              )}

              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                    <input
                      id="signup-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-email"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                    <input
                      id="signup-email"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="aarav@brand.in"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-phone"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                    <input
                      id="signup-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                    <input
                      id="signup-password"
                      type={showSignupPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((prev) => !prev)}
                      aria-label={
                        showSignupPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#52606D] transition-colors hover:text-[#1F2933]"
                    >
                      {showSignupPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={signupLoading}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {signupLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Toggle back to Login */}
              <div className="border-t border-[#E5E0D8] pt-5 text-center text-xs text-[#52606D]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="cursor-pointer font-semibold text-[#1B4332] hover:underline"
                >
                  Login
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
