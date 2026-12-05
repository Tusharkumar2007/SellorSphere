"use client";

import { Enrollment, UserProfile } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  IndianRupee,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  Receipt,
  Save,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

interface ProfileDashboardProps {
  profile: UserProfile;
  enrollments: Enrollment[];
  errorMessage?: string;
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN").format(amount);
}

function formatDate(dateString: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export function ProfileDashboard({
  profile,
  enrollments,
  errorMessage,
}: ProfileDashboardProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newEmail, setNewEmail] = useState(profile.email);
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileStatus(null);

    if (!isSupabaseConfigured()) {
      setProfileStatus({
        type: "error",
        text: "Supabase is not configured.",
      });
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setProfileStatus({
        type: "error",
        text: "Full Name cannot be empty.",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const supabase = createClient();

      const { data: savedProfile, error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: profile.id,
            email: profile.email,
            full_name: trimmedName,
            phone: trimmedPhone,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select("full_name, phone")
        .single();

      if (profileError) {
        setProfileStatus({ type: "error", text: profileError.message });
        return;
      }

      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
          phone: trimmedPhone,
        },
      });

      if (authError) {
        setProfileStatus({ type: "error", text: authError.message });
        return;
      }

      setFullName(savedProfile?.full_name || trimmedName);
      setPhone(savedProfile?.phone ?? trimmedPhone);
      setProfileStatus({
        type: "success",
        text: "Profile details saved successfully.",
      });
      router.refresh();
    } catch (err) {
      setProfileStatus({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleEmailUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setEmailStatus(null);

    if (!isSupabaseConfigured()) {
      setEmailStatus({
        type: "error",
        text: "Supabase is not configured.",
      });
      return;
    }

    const trimmedEmail = newEmail.trim();
    if (!trimmedEmail) {
      setEmailStatus({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    if (trimmedEmail.toLowerCase() === profile.email.toLowerCase()) {
      setEmailStatus({
        type: "error",
        text: "Enter a new email address different from your current email.",
      });
      return;
    }

    setSavingEmail(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        email: trimmedEmail,
      });

      if (error) {
        setEmailStatus({ type: "error", text: error.message });
        return;
      }

      setEmailStatus({
        type: "success",
        text: "Verification link sent to your new email. Please verify it to complete the update.",
      });
    } catch (err) {
      setEmailStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update email.",
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (!isSupabaseConfigured()) {
      setPasswordStatus({
        type: "error",
        text: "Supabase is not configured.",
      });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordStatus({
        type: "error",
        text: "New password must be at least 6 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: "error",
        text: "Passwords do not match.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setPasswordStatus({ type: "error", text: error.message });
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus({
        type: "success",
        text: "Password updated successfully.",
      });
    } catch (err) {
      setPasswordStatus({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      {/* Header — White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight text-[#1F2933]">
              Profile Settings &amp; Payment History
            </h1>
            <p className="text-sm text-[#52606D]">
              Manage your account details, email, password, and workshop
              invoices.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F5F1EB] px-4 py-2 text-xs font-medium text-[#1F2933]">
            <Mail className="h-3.5 w-3.5 text-[#1B4332]" />
            <span>{profile.email}</span>
          </div>
        </div>
      </section>

      {/* Main Content — Warm Beige */}
      <section className="bg-[#F5F1EB] py-12">
        <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Update Name, Mobile & Email */}
            <section className="space-y-6 rounded-3xl border border-[#E5E0D8] bg-white p-6">
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#1F2933]">
                      Personal Details
                    </h2>
                    <p className="text-xs text-[#52606D]">
                      Update Full Name and Mobile Number
                    </p>
                  </div>
                </div>

                {profileStatus && (
                  <div
                    className={`mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                      profileStatus.type === "success"
                        ? "bg-[#F5F1EB] text-[#1B4332]"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {profileStatus.type === "success" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{profileStatus.text}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-name"
                      className="block text-xs font-medium text-[#1F2933]"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                      <input
                        id="profile-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-phone"
                      className="block text-xs font-medium text-[#1F2933]"
                    >
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                      <input
                        id="profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Name &amp; Mobile
                      </>
                    )}
                  </button>
                </form>
              </div>

              <form
                onSubmit={handleEmailUpdate}
                className="space-y-4 border-t border-[#E5E0D8] pt-5"
              >
                <h3 className="text-sm font-bold text-[#1F2933]">
                  Update Email Address
                </h3>

                {emailStatus && (
                  <div
                    className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                      emailStatus.type === "success"
                        ? "bg-[#F5F1EB] text-[#1B4332]"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {emailStatus.type === "success" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{emailStatus.text}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-email"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52606D]" />
                    <input
                      id="profile-email"
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingEmail}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1B4332] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B4332] transition-colors duration-200 hover:bg-[#1B4332] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingEmail ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Verification...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" />
                      Update Email
                    </>
                  )}
                </button>
              </form>
            </section>

            {/* Change Password */}
            <section className="rounded-3xl border border-[#E5E0D8] bg-white p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1F2933]">
                    Change Password
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Set a strong password for your account
                  </p>
                </div>
              </div>

              {passwordStatus && (
                <div
                  className={`mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                    passwordStatus.type === "success"
                      ? "bg-[#F5F1EB] text-[#1B4332]"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {passwordStatus.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{passwordStatus.text}</span>
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2.5 pl-4 pr-10 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#52606D] transition-colors hover:text-[#1F2933]"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="confirm-password"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-password"
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-[#D9D4CC] bg-white px-4 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1B4332] bg-white px-5 py-3 text-sm font-semibold text-[#1B4332] transition-colors duration-200 hover:bg-[#1B4332] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPassword ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      Update Password
                    </>
                  )}
                </button>
              </form>
            </section>
          </div>

          {/* Payment History */}
          <section className="rounded-3xl border border-[#E5E0D8] bg-white p-6">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                  <Receipt className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1F2933]">
                    Payment History
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Workshop &amp; course enrollment records
                  </p>
                </div>
              </div>

              <Link
                href="/your-courses"
                className="cursor-pointer text-xs font-semibold text-[#1B4332] hover:underline"
              >
                View Enrolled Courses &rarr;
              </Link>
            </div>

            {errorMessage && (
              <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">
                Unable to load payment history: {errorMessage}
              </div>
            )}

            {enrollments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D9D4CC] bg-[#F5F1EB] px-4 py-12 text-center">
                <CreditCard className="h-8 w-8 text-[#1B4332]" />
                <p className="mt-3 text-sm font-semibold text-[#1F2933]">
                  No payment records yet
                </p>
                <p className="mt-1 text-xs text-[#52606D]">
                  Your workshop enrollment transactions will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E0D8] text-xs uppercase tracking-wider text-[#52606D]">
                      <th className="pb-3 pr-4 font-semibold">
                        Course / Workshop
                      </th>
                      <th className="pb-3 px-4 font-semibold">Date</th>
                      <th className="pb-3 px-4 font-semibold">Reference</th>
                      <th className="pb-3 px-4 font-semibold">Amount</th>
                      <th className="pb-3 pl-4 text-right font-semibold">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E0D8]">
                    {enrollments.map((item) => {
                      const amount =
                        item.amount_paid || item.courses?.price || 0;
                      const status = (item.payment_status || "paid").toLowerCase();

                      return (
                        <tr key={item.id}>
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-[#1F2933]">
                              {item.courses?.title || "Workshop Enrollment"}
                            </p>
                            {item.courses?.type && (
                              <span className="text-xs text-[#52606D]">
                                {item.courses.type}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#52606D]">
                            {formatDate(item.enrolled_at)}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#52606D]">
                            {item.payment_reference || item.id.slice(0, 8)}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#1F2933]">
                            <span className="inline-flex items-center">
                              <IndianRupee className="h-3.5 w-3.5 text-[#1B4332]" />
                              {formatINR(amount)}
                            </span>
                          </td>
                          <td className="py-3.5 pl-4 text-right">
                            <span
                              className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold capitalize ${
                                status === "paid" || status === "completed"
                                  ? "bg-[#1B4332] text-white"
                                  : "bg-[#F5F1EB] text-[#1F2933]"
                              }`}
                            >
                              {item.payment_status || "Paid"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
