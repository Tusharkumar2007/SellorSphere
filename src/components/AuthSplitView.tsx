"use client";

import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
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
type RecoveryStep = null | "email" | "otp" | "password";

export function AuthSplitView({ nextPath, initialError }: AuthSplitViewProps) {
  const router = useRouter();
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";

  const [authMode, setAuthMode] = useState<AuthMode>("login");

  // OAuth State (Google)
  const [oauthLoading, setOAuthLoading] = useState(false);

  // Login State
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("password");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(
    initialError === "auth_callback_failed"
      ? "Authentication failed or link expired. Please sign in again."
      : null
  );
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  // 3-Step Forgot Password Recovery State
  const [recoveryStep, setRecoveryStep] = useState<RecoveryStep>(null);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryOtp, setRecoveryOtp] = useState("");
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState("");
  const [showRecoveryPassword, setShowRecoveryPassword] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  // Sign Up State
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupDuplicateEmail, setSignupDuplicateEmail] = useState<
    string | null
  >(null);
  const [signupMessage, setSignupMessage] = useState<string | null>(null);

  // Sign Up 6-Digit Email OTP Step
  const [signupOtpStep, setSignupOtpStep] = useState(false);
  const [pendingSignupEmail, setPendingSignupEmail] = useState("");
  const [signupOtpCode, setSignupOtpCode] = useState("");
  const [resendingSignupOtp, setResendingSignupOtp] = useState(false);

  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setRecoveryStep(null);
    setSignupOtpStep(false);
    setSignupDuplicateEmail(null);
    setLoginError(null);
    setLoginMessage(null);
    setSignupError(null);
    setSignupMessage(null);
  };

  const switchToLoginWithEmail = (prefillEmail: string) => {
    setAuthMode("login");
    setLoginMethod("password");
    setRecoveryStep(null);
    setSignupOtpStep(false);
    setLoginEmail(prefillEmail);
    setLoginError(null);
    setLoginMessage(null);
    setSignupError(null);
    setSignupDuplicateEmail(null);
    setSignupMessage(null);
  };

  // --- OAUTH (GOOGLE) ---
  const handleGoogleLogin = async () => {
    const setErr = authMode === "login" ? setLoginError : setSignupError;
    setErr(null);

    if (!isSupabaseConfigured()) {
      setErr(
        "Supabase environment variables are missing. Add them to .env.local first."
      );
      return;
    }

    setOAuthLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErr(error.message);
        setOAuthLoading(false);
      }
    } catch (err) {
      setErr(
        err instanceof Error ? err.message : "Failed to continue with Google."
      );
      setOAuthLoading(false);
    }
  };

  // --- PASSWORD LOGIN ---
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

  // --- LOGIN WITH EMAIL OTP ---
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
      const { error } = await supabase.auth.signInWithOtp({
        email: loginEmail.trim(),
        options: {
          shouldCreateUser: false,
        },
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (
          msg.includes("signups not allowed") ||
          msg.includes("user not found") ||
          msg.includes("not found")
        ) {
          setLoginError("No account found with this email. Please sign up first.");
        } else {
          setLoginError(error.message);
        }
        return;
      }

      setOtpSent(true);
      setLoginMessage(
        "We sent a 6-digit login OTP to your email. Enter the code below."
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

  // --- 3-STEP FORGOT PASSWORD RECOVERY ---
  const openRecoveryFlow = () => {
    setLoginError(null);
    setLoginMessage(null);
    setRecoveryEmail(loginEmail.trim());
    setRecoveryOtp("");
    setRecoveryPassword("");
    setRecoveryConfirmPassword("");
    setRecoveryStep("email");
  };

  const handleSendRecoveryOtp = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginMessage(null);

    if (!isSupabaseConfigured()) {
      setLoginError(
        "Supabase environment variables are missing. Add them to .env.local first."
      );
      return;
    }

    const email = recoveryEmail.trim();
    if (!email) {
      setLoginError("Please enter your registered email address.");
      return;
    }

    setRecoveryLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email);

      if (error) {
        setLoginError(error.message);
        return;
      }

      setRecoveryStep("otp");
      setLoginMessage(
        `A 6-digit recovery OTP has been sent to ${email}. Enter it below.`
      );
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Failed to send reset OTP."
      );
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleVerifyRecoveryOtp = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginMessage(null);

    if (!isSupabaseConfigured()) return;

    const token = recoveryOtp.trim();
    if (!token) {
      setLoginError("Please enter the 6-digit OTP from your email.");
      return;
    }

    setRecoveryLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email: recoveryEmail.trim(),
        token,
        type: "recovery",
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      setRecoveryStep("password");
      setLoginMessage("OTP verified! Set your new password below.");
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Invalid or expired recovery OTP."
      );
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleUpdateRecoveredPassword = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginMessage(null);

    if (recoveryPassword.length < 6) {
      setLoginError("Password must be at least 6 characters long.");
      return;
    }

    if (recoveryPassword !== recoveryConfirmPassword) {
      setLoginError("Passwords do not match.");
      return;
    }

    setRecoveryLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: recoveryPassword,
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Unable to update password."
      );
    } finally {
      setRecoveryLoading(false);
    }
  };

  // --- SIGN UP WITH DUPLICATE CHECK + 6-DIGIT EMAIL OTP ---
  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setSignupDuplicateEmail(null);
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
      const trimmedName = fullName.trim();
      const trimmedEmail = signupEmail.trim();
      const trimmedPhone = phone.trim();

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: signupPassword,
        options: {
          data: {
            full_name: trimmedName,
            phone: trimmedPhone,
          },
        },
      });

      const isDuplicateError = Boolean(
        error?.message?.toLowerCase().includes("already registered") ||
          error?.message?.toLowerCase().includes("already exists")
      );
      const isDuplicateIdentity = Boolean(
        !error && data?.user?.identities && data.user.identities.length === 0
      );

      if (isDuplicateError || isDuplicateIdentity) {
        setSignupOtpStep(false);
        setSignupDuplicateEmail(trimmedEmail);
        setSignupError(
          "Account already exists with this email. Please try with a different email or log in."
        );
        return;
      }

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

      if (data?.user?.identities && data.user.identities.length > 0) {
        setPendingSignupEmail(trimmedEmail);
        setSignupOtpCode("");
        setSignupOtpStep(true);
        setSignupMessage(
          `We sent a 6-digit verification code to ${trimmedEmail}.`
        );
        return;
      }

      setSignupError("Unable to start verification. Please try again.");
    } catch (err) {
      setSignupError(
        err instanceof Error ? err.message : "Failed to create account."
      );
    } finally {
      setSignupLoading(false);
    }
  };

  const handleVerifySignupOtp = async (e: FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setSignupMessage(null);

    if (!isSupabaseConfigured()) return;

    const token = signupOtpCode.trim();
    if (!token) {
      setSignupError("Please enter the 6-digit verification code.");
      return;
    }

    setSignupLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.verifyOtp({
        email: pendingSignupEmail,
        token,
        type: "signup",
      });

      if (error) {
        setSignupError(error.message);
        return;
      }

      if (data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          email: pendingSignupEmail,
          full_name: fullName.trim(),
          phone: phone.trim(),
          updated_at: new Date().toISOString(),
        });
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setSignupError(
        err instanceof Error ? err.message : "OTP verification failed."
      );
    } finally {
      setSignupLoading(false);
    }
  };

  const handleResendSignupOtp = async () => {
    if (!isSupabaseConfigured() || !pendingSignupEmail) return;
    setSignupError(null);
    setSignupMessage(null);
    setResendingSignupOtp(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: pendingSignupEmail,
      });

      if (error) {
        setSignupError(error.message);
        return;
      }

      setSignupMessage(
        `A new 6-digit verification code has been sent to ${pendingSignupEmail}.`
      );
    } catch (err) {
      setSignupError(
        err instanceof Error ? err.message : "Failed to resend OTP."
      );
    } finally {
      setResendingSignupOtp(false);
    }
  };

  const renderOAuthSection = () => (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={oauthLoading}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#D9D4CC] bg-white px-4 py-2.5 text-xs font-semibold text-[#1F2933] transition-colors duration-200 hover:border-[#1B4332]/40 hover:bg-[#F5F1EB] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {oauthLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#1B4332]" />
        ) : (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </button>

      <div className="relative flex items-center py-1">
        <div className="grow border-t border-[#E5E0D8]" />
        <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#52606D]">
          OR
        </span>
        <div className="grow border-t border-[#E5E0D8]" />
      </div>
    </div>
  );

  return (
    <div className="bg-[#F5F1EB] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl border border-[#E5E0D8] bg-white p-7 shadow-sm sm:p-9">
          {authMode === "login" ? (
            recoveryStep ? (
              /* 3-STEP FORGOT PASSWORD RECOVERY */
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#1F2933]">
                      Reset Password
                    </h1>
                    <p className="mt-1 text-xs text-[#52606D]">
                      {recoveryStep === "email" &&
                        "Step 1 of 3: Enter your registered email to receive a 6-digit OTP"}
                      {recoveryStep === "otp" &&
                        `Step 2 of 3: Enter the 6-digit OTP sent to ${recoveryEmail}`}
                      {recoveryStep === "password" &&
                        "Step 3 of 3: Create your new password"}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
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

                {recoveryStep === "email" && (
                  <form onSubmit={handleSendRecoveryOtp} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="recovery-email"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Registered Email Address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                        <input
                          id="recovery-email"
                          type="email"
                          required
                          value={recoveryEmail}
                          onChange={(e) => setRecoveryEmail(e.target.value)}
                          placeholder="you@brand.in"
                          className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] placeholder-[#52606D]/60 focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={recoveryLoading}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {recoveryLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending Reset OTP...
                        </>
                      ) : (
                        <>
                          Send Reset OTP
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {recoveryStep === "otp" && (
                  <form
                    onSubmit={handleVerifyRecoveryOtp}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <label
                        htmlFor="recovery-otp"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Enter 6-Digit Reset OTP
                      </label>
                      <input
                        id="recovery-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={recoveryOtp}
                        onChange={(e) =>
                          setRecoveryOtp(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="123456"
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white px-4 py-2.5 text-center font-mono text-base tracking-[0.35em] text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={recoveryLoading || recoveryOtp.length < 6}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {recoveryLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Verifying OTP...
                        </>
                      ) : (
                        <>
                          Verify Reset OTP
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleSendRecoveryOtp({
                          preventDefault: () => {},
                        } as FormEvent)
                      }
                      disabled={recoveryLoading}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Resend Reset OTP
                    </button>
                  </form>
                )}

                {recoveryStep === "password" && (
                  <form
                    onSubmit={handleUpdateRecoveredPassword}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <label
                        htmlFor="recovery-new-password"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                        <input
                          id="recovery-new-password"
                          type={showRecoveryPassword ? "text" : "password"}
                          minLength={6}
                          required
                          value={recoveryPassword}
                          onChange={(e) => setRecoveryPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowRecoveryPassword((prev) => !prev)
                          }
                          aria-label={
                            showRecoveryPassword
                              ? "Hide password"
                              : "Show password"
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#52606D] transition-colors hover:text-[#1F2933]"
                        >
                          {showRecoveryPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="recovery-confirm-password"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                        <input
                          id="recovery-confirm-password"
                          type={showRecoveryPassword ? "text" : "password"}
                          minLength={6}
                          required
                          value={recoveryConfirmPassword}
                          onChange={(e) =>
                            setRecoveryConfirmPassword(e.target.value)
                          }
                          placeholder="Re-enter new password"
                          className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={recoveryLoading}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {recoveryLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Updating Password...
                        </>
                      ) : (
                        <>
                          Update Password
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                <div className="border-t border-[#E5E0D8] pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryStep(null);
                      setLoginError(null);
                      setLoginMessage(null);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Login
                  </button>
                </div>
              </div>
            ) : (
              /* LOGIN VIEW */
              <div className="space-y-6">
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

                {renderOAuthSection()}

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
                    Login with Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod("otp");
                      setOtpSent(false);
                      setOtpCode("");
                      setLoginError(null);
                      setLoginMessage(null);
                    }}
                    className={`cursor-pointer rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-200 ${
                      loginMethod === "otp"
                        ? "bg-[#1B4332] text-white"
                        : "text-[#52606D] hover:text-[#1F2933]"
                    }`}
                  >
                    Login with Email OTP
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
                          onClick={openRecoveryFlow}
                          className="cursor-pointer text-xs font-semibold text-[#1B4332] transition-opacity hover:underline"
                        >
                          Forgot Password?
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
                            showLoginPassword
                              ? "Hide password"
                              : "Show password"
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
                            {otpSent ? "Resend Login OTP" : "Send Login OTP"}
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
                            maxLength={6}
                            required
                            value={otpCode}
                            onChange={(e) =>
                              setOtpCode(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="123456"
                            className="w-full rounded-xl border border-[#D9D4CC] bg-white px-4 py-2.5 text-center font-mono text-base tracking-[0.35em] text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={loginLoading || otpCode.length < 6}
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
            )
          ) : signupOtpStep ? (
            /* SIGN UP 6-DIGIT EMAIL OTP STEP */
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#1F2933]">
                    Verify Your Email
                  </h1>
                  <p className="mt-1 text-xs text-[#52606D]">
                    Enter the 6-digit OTP sent to{" "}
                    <span className="font-semibold text-[#1F2933]">
                      {pendingSignupEmail}
                    </span>
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                  <ShieldCheck className="h-5 w-5" />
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

              <form onSubmit={handleVerifySignupOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-otp-code"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    6-Digit Verification OTP
                  </label>
                  <input
                    id="signup-otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={signupOtpCode}
                    onChange={(e) =>
                      setSignupOtpCode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="123456"
                    className="w-full rounded-xl border border-[#D9D4CC] bg-white px-4 py-2.5 text-center font-mono text-base tracking-[0.35em] text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={signupLoading || signupOtpCode.length < 6}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {signupLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying OTP...
                    </>
                  ) : (
                    <>
                      Verify &amp; Complete Sign Up
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E0D8] pt-4 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSignupOtpStep(false);
                    setSignupError(null);
                    setSignupMessage(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#52606D] hover:text-[#1F2933]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Edit Details
                </button>

                <button
                  type="button"
                  onClick={handleResendSignupOtp}
                  disabled={resendingSignupOtp}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#1B4332] hover:underline disabled:opacity-50"
                >
                  {resendingSignupOtp ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Resending...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Resend OTP
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* SIGN UP FORM VIEW */
            <div className="space-y-6">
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

              {renderOAuthSection()}

              {signupError && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 px-3.5 py-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="space-y-1">
                    <span>{signupError}</span>
                    {signupDuplicateEmail && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            switchToLoginWithEmail(signupDuplicateEmail)
                          }
                          className="cursor-pointer font-semibold text-[#1B4332] underline"
                        >
                          Log in instead
                        </button>
                      </div>
                    )}
                  </div>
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
                    Phone Number (optional)
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                    <input
                      id="signup-phone"
                      type="tel"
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
