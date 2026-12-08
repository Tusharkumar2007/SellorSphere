"use client";

import { BrandMark } from "@/components/BrandMark";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SiteSettings, UserProfile } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PencilLine,
  Phone,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, ReactNode, useEffect, useState } from "react";

interface AppShellProps {
  children: ReactNode;
  userProfile: UserProfile | null;
  siteSettings: SiteSettings;
}

export function AppShell({
  children,
  userProfile,
  siteSettings,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Collapsible Profile Sidebar state (used ONLY when logged in)
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const drawerOpen = Boolean(userProfile) && openForPath === pathname;

  // Collapsible "Update Profile" and "Change Password" toggles (closed by default)
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  // Mobile dropdown menu state (ONLY when logged in on < md screens)
  const [mobileMenuForPath, setMobileMenuForPath] = useState<string | null>(
    null
  );
  const mobileMenuOpen =
    Boolean(userProfile) && mobileMenuForPath === pathname;

  const setDrawerOpen = (open: boolean) => {
    setOpenForPath(open ? pathname : null);
    if (open) {
      setMobileMenuForPath(null);
    }
    if (!open) {
      setEditProfileOpen(false);
      setChangePasswordOpen(false);
    }
  };

  // Local override for instant UI sync across navbar, avatar initials, and summary card
  const [profileOverride, setProfileOverride] = useState<{
    userId: string;
    full_name: string;
    phone: string;
  } | null>(null);

  const activeOverride =
    userProfile && profileOverride?.userId === userProfile.id
      ? profileOverride
      : null;

  const displayedName =
    activeOverride?.full_name ?? userProfile?.full_name ?? "Seller";
  const displayedPhone = activeOverride?.phone ?? userProfile?.phone ?? "";
  const displayedEmail = userProfile?.email ?? "";

  // Form states inside collapsible "Update Profile"
  const [fullName, setFullName] = useState(userProfile?.full_name ?? "");
  const [phone, setPhone] = useState(userProfile?.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newEmail, setNewEmail] = useState(userProfile?.email ?? "");
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailNotice, setEmailNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Top navigation progress bar state (triggered on internal link clicks, clears when pathname updates)
  const [navProgressFrom, setNavProgressFrom] = useState<string | null>(null);
  const isNavigating = navProgressFrom !== null && navProgressFrom === pathname;

  useEffect(() => {
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === pathname) return;

        setNavProgressFrom(pathname);
        if (fallbackTimer) clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(() => {
          setNavProgressFrom(null);
        }, 6000);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "USER_UPDATED"
      ) {
        if (event === "SIGNED_OUT") {
          setProfileOverride(null);
        }
        router.refresh();
      }
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const handleOpenDrawer = () => {
    if (userProfile) {
      setFullName(displayedName);
      setPhone(displayedPhone);
      setNewEmail(displayedEmail);
      setProfileNotice(null);
      setEmailNotice(null);
      setPasswordNotice(null);
    }
    setEditProfileOpen(false);
    setChangePasswordOpen(false);
    setDrawerOpen(true);
  };

  const handleToggleEditProfile = () => {
    setEditProfileOpen((prev) => {
      const next = !prev;
      if (next) {
        setFullName(displayedName);
        setPhone(displayedPhone);
        setNewEmail(displayedEmail);
        setProfileNotice(null);
        setEmailNotice(null);
        setPasswordNotice(null);
      } else {
        setChangePasswordOpen(false);
      }
      return next;
    });
  };

  const navTabs = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Workshops", href: "/workshops" },
    ...(userProfile
      ? [{ label: "Your Courses", href: "/your-courses" }]
      : []),
  ];

  const isActiveTab = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!userProfile || !isSupabaseConfigured()) return;

    setProfileNotice(null);
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setProfileNotice({ type: "error", text: "Full Name cannot be empty." });
      return;
    }

    setSavingProfile(true);
    try {
      const supabase = createClient();

      // 1. Persist to Supabase `profiles` table and verify response
      const { data: savedProfile, error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: userProfile.id,
            email: userProfile.email,
            full_name: trimmedName,
            phone: trimmedPhone,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select("full_name, phone")
        .single();

      if (profileError) {
        setProfileNotice({ type: "error", text: profileError.message });
        return;
      }

      // 2. Sync Supabase Auth user_metadata and verify response
      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: trimmedName, phone: trimmedPhone },
      });

      if (authError) {
        setProfileNotice({ type: "error", text: authError.message });
        return;
      }

      const persistedName = savedProfile?.full_name || trimmedName;
      const persistedPhone = savedProfile?.phone ?? trimmedPhone;

      setProfileOverride({
        userId: userProfile.id,
        full_name: persistedName,
        phone: persistedPhone,
      });
      setFullName(persistedName);
      setPhone(persistedPhone);
      setProfileNotice({
        type: "success",
        text: "Profile updated and saved.",
      });
      router.refresh();
    } catch (err) {
      setProfileNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Unable to update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleEmailUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!userProfile || !isSupabaseConfigured()) return;

    setEmailNotice(null);
    const trimmedEmail = newEmail.trim();

    if (!trimmedEmail) {
      setEmailNotice({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    if (trimmedEmail.toLowerCase() === displayedEmail.toLowerCase()) {
      setEmailNotice({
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
        setEmailNotice({ type: "error", text: error.message });
        return;
      }

      setEmailNotice({
        type: "success",
        text: "Verification link sent to your new email. Please verify it to complete the update.",
      });
    } catch (err) {
      setEmailNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to update email.",
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!userProfile || !isSupabaseConfigured()) return;

    setPasswordNotice(null);
    if (newPassword.length < 6) {
      setPasswordNotice({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice({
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
        setPasswordNotice({ type: "error", text: error.message });
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      setPasswordNotice({
        type: "success",
        text: "Password updated successfully.",
      });
    } catch (err) {
      setPasswordNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Unable to update password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured()) return;
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setProfileOverride(null);
      setDrawerOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const initials =
    displayedName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "SS";

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1F2933]">
      {/* Thin #1B4332 Top Navigation Progress Bar */}
      {isNavigating && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] bg-transparent"
        >
          <div className="h-full bg-[#1B4332] animate-nav-progress" />
        </div>
      )}

      {/* Top Navbar (Sticky, Pure White with Subtle Border) */}
      <header className="sticky top-0 z-30 border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 lg:px-8">
          {/* Left: SellorSphere Brand Logo */}
          <div className="shrink-0 md:justify-self-start">
            <Link
              href="/"
              className="inline-flex cursor-pointer items-center transition-opacity duration-200 hover:opacity-85 focus:outline-none"
            >
              <BrandMark
                brandName={siteSettings.brand_name}
                logoUrl={siteSettings.logo_url}
              />
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <nav
            className="hidden md:flex items-center justify-center gap-2"
            aria-label="Primary navigation"
          >
            {navTabs.map((tab) => {
              const active = isActiveTab(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-[#1B4332] text-white"
                      : "text-[#52606D] hover:bg-[#F5F1EB] hover:text-[#1F2933]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Login / Sign Up for Guests OR Profile Avatar + Mobile Menu Button when Logged In */}
          <div className="shrink-0 md:justify-self-end">
            {userProfile ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenDrawer}
                  aria-label="Open profile sidebar"
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E5E0D8] bg-[#F5F1EB] p-1 text-sm font-medium text-[#1F2933] transition-all duration-200 hover:border-[#1B4332]/50 hover:bg-[#EDE7DE] sm:py-1 sm:pl-1.5 sm:pr-3"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332] text-xs font-semibold text-white">
                    {initials}
                  </span>
                  <span className="hidden max-w-[120px] truncate sm:inline">
                    {displayedName}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setMobileMenuForPath(mobileMenuOpen ? null : pathname)
                  }
                  aria-expanded={mobileMenuOpen}
                  aria-label={
                    mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
                  }
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E5E0D8] bg-[#F5F1EB] text-[#1F2933] transition-colors duration-200 hover:border-[#1B4332]/50 hover:bg-[#EDE7DE] md:hidden"
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1B4332] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B4332] transition-all duration-200 hover:bg-[#1B4332] hover:text-white sm:px-4 sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span>Login / Sign Up</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Center Tabs Row (< md) — Visible ONLY when Logged Out */}
        {!userProfile && (
          <div className="flex items-center justify-center gap-2 border-t border-[#E5E0D8] bg-white px-4 py-2 md:hidden">
            {navTabs.map((tab) => {
              const active = isActiveTab(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    active
                      ? "bg-[#1B4332] text-white"
                      : "bg-[#F5F1EB] text-[#1F2933] hover:bg-[#EDE7DE]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        )}

        {/* Mobile Dropdown Menu Panel (< md) — Logged In Only */}
        {userProfile && mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="space-y-2 border-t border-[#E5E0D8] bg-white px-4 py-3 md:hidden"
          >
            {navTabs.map((tab) => {
              const active = isActiveTab(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => setMobileMenuForPath(null)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "bg-[#183328] text-white"
                      : "bg-[#F5F1EB] text-[#1F2933] hover:bg-[#EDE7DE]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              );
            })}

            {userProfile.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuForPath(null)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
                  isActiveTab("/admin")
                    ? "bg-[#183328] text-white"
                    : "bg-[#F5F1EB] text-[#1F2933] hover:bg-[#EDE7DE]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Admin</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            )}
          </nav>
        )}
      </header>

      {/* Slide-Over Profile Sidebar Drawer (ONLY WHEN LOGGED IN) */}
      {userProfile && drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 cursor-pointer bg-[#1F2933]/40 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside
            className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#E5E0D8] bg-white p-6 shadow-2xl"
            aria-label="Profile sidebar"
          >
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1B4332] text-sm font-bold text-white">
                    {initials}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#1F2933]">
                      {displayedName}
                    </h2>
                    <p className="text-xs text-[#52606D]">Seller Account</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close profile sidebar"
                  className="cursor-pointer rounded-lg p-2 text-[#52606D] transition-colors duration-200 hover:bg-[#F5F1EB] hover:text-[#1F2933]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* User Summary Card (Name, Email, Phone) */}
              <div className="space-y-2.5 rounded-2xl bg-[#F5F1EB] p-4 text-xs text-[#1F2933]">
                <div className="flex items-center gap-2.5">
                  <User className="h-4 w-4 shrink-0 text-[#1B4332]" />
                  <span className="font-semibold">{displayedName}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#1B4332]" />
                  <span className="truncate text-[#52606D]">
                    {displayedEmail}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#1B4332]" />
                  <span className="text-[#52606D]">
                    {displayedPhone || "No phone added"}
                  </span>
                </div>
              </div>

              {/* Primary Drawer Actions: Enrolled Courses, Update Profile, Admin Panel (if admin) */}
              <div className="space-y-2.5">
                <Link
                  href="/your-courses"
                  onClick={() => setDrawerOpen(false)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-3 text-sm font-semibold text-[#1B4332] transition-all duration-200 hover:bg-[#1B4332] hover:text-white"
                >
                  <span className="flex items-center gap-2.5">
                    <BookOpen className="h-4 w-4" />
                    Enrolled Courses
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {userProfile.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-3 text-sm font-semibold text-[#1B4332] transition-all duration-200 hover:bg-[#1B4332] hover:text-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4" />
                      Admin Panel
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleToggleEditProfile}
                  aria-expanded={editProfileOpen}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                    editProfileOpen
                      ? "border-[#1B4332] bg-[#1B4332] text-white"
                      : "border-[#E5E0D8] bg-white text-[#1F2933] hover:border-[#1B4332]/50 hover:bg-[#F5F1EB]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <PencilLine className="h-4 w-4" />
                    Update Profile
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      editProfileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Collapsible "Update Profile" Section — Hidden by Default */}
              {editProfileOpen && (
                <div className="space-y-5 rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-4">
                  {/* 1. Update Name & Mobile Number */}
                  <form onSubmit={handleProfileSave} className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52606D]">
                      Name &amp; Mobile Number
                    </h3>

                    {profileNotice && (
                      <div
                        className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs ${
                          profileNotice.type === "success"
                            ? "bg-[#1B4332]/10 text-[#1B4332]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {profileNotice.type === "success" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <span>{profileNotice.text}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label
                        htmlFor="drawer-full-name"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Full Name
                      </label>
                      <input
                        id="drawer-full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="drawer-phone"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="drawer-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingProfile ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          Save Name &amp; Mobile
                        </>
                      )}
                    </button>
                  </form>

                  {/* 2. Update Email */}
                  <form
                    onSubmit={handleEmailUpdate}
                    className="space-y-3 border-t border-[#E5E0D8] pt-4"
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52606D]">
                      Update Email
                    </h3>

                    {emailNotice && (
                      <div
                        className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs ${
                          emailNotice.type === "success"
                            ? "bg-[#1B4332]/10 text-[#1B4332]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {emailNotice.type === "success" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <span>{emailNotice.text}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label
                        htmlFor="drawer-email"
                        className="block text-xs font-medium text-[#1F2933]"
                      >
                        Email Address
                      </label>
                      <input
                        id="drawer-email"
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="new-email@brand.in"
                        className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingEmail}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#1B4332] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B4332] transition-colors duration-200 hover:bg-[#1B4332] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingEmail ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Sending Verification...
                        </>
                      ) : (
                        <>
                          <Mail className="h-3.5 w-3.5" />
                          Update Email
                        </>
                      )}
                    </button>
                  </form>

                  {/* 3. Collapsible Change Password Subsection */}
                  <div className="border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => setChangePasswordOpen((prev) => !prev)}
                      aria-expanded={changePasswordOpen}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-1.5 text-xs font-semibold text-[#1F2933] transition-colors hover:bg-[#F5F1EB]"
                    >
                      <span className="flex items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 text-[#1B4332]" />
                        Change Password
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[#52606D] transition-transform duration-200 ${
                          changePasswordOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {changePasswordOpen && (
                      <form
                        onSubmit={handlePasswordChange}
                        className="mt-3 space-y-3"
                      >
                        {passwordNotice && (
                          <div
                            className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs ${
                              passwordNotice.type === "success"
                                ? "bg-[#1B4332]/10 text-[#1B4332]"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {passwordNotice.type === "success" ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                            ) : (
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            )}
                            <span>{passwordNotice.text}</span>
                          </div>
                        )}

                        <div className="space-y-1">
                          <label
                            htmlFor="drawer-new-password"
                            className="block text-xs font-medium text-[#1F2933]"
                          >
                            New Password
                          </label>
                          <div className="relative">
                            <input
                              id="drawer-new-password"
                              type={showPassword ? "text" : "password"}
                              minLength={6}
                              required
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Minimum 6 characters"
                              className="w-full rounded-xl border border-[#D9D4CC] bg-white py-2 pl-3.5 pr-10 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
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

                        <div className="space-y-1">
                          <label
                            htmlFor="drawer-confirm-password"
                            className="block text-xs font-medium text-[#1F2933]"
                          >
                            Confirm Password
                          </label>
                          <input
                            id="drawer-confirm-password"
                            type={showPassword ? "text" : "password"}
                            minLength={6}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={savingPassword}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {savingPassword ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            <>
                              <KeyRound className="h-3.5 w-3.5" />
                              Update Password
                            </>
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout Button */}
            <div className="mt-6 border-t border-[#E5E0D8] pt-4">
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F5F1EB] px-4 py-3 text-sm font-semibold text-[#1F2933] transition-colors duration-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Section 7: Deep Forest Green Footer (#1B4332 with white text) */}
      <footer className="bg-[#1B4332] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="space-y-4">
            <BrandMark
              inverted
              brandName={siteSettings.brand_name}
              logoUrl={siteSettings.logo_url}
            />
            <p className="max-w-sm text-sm leading-relaxed text-white/80">
              End-to-end e-commerce growth services and practitioner-led seller
              workshops built for ambitious Indian brands.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/70">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm text-white/90">
              <li>
                <Link
                  href="/about"
                  className="inline-flex cursor-pointer items-center transition-opacity duration-200 hover:underline hover:opacity-80"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex cursor-pointer items-center transition-opacity duration-200 hover:underline hover:opacity-80"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="inline-flex cursor-pointer items-center transition-opacity duration-200 hover:underline hover:opacity-80"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex cursor-pointer items-center transition-opacity duration-200 hover:underline hover:opacity-80"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/refund-policy"
                  className="inline-flex cursor-pointer items-center transition-opacity duration-200 hover:underline hover:opacity-80"
                >
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/70">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              <li>
                <a
                  href={`mailto:${siteSettings.contact_email}`}
                  className="inline-flex cursor-pointer items-center gap-2.5 transition-opacity duration-200 hover:opacity-75"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>{siteSettings.contact_email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${siteSettings.contact_phone.replace(/\s+/g, "")}`}
                  className="inline-flex cursor-pointer items-center gap-2.5 transition-opacity duration-200 hover:opacity-75"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{siteSettings.contact_phone}</span>
                </a>
              </li>
            </ul>
          </div>

          {(siteSettings.instagram_url?.trim() ||
            siteSettings.youtube_url?.trim() ||
            siteSettings.facebook_url?.trim()) && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-white/70">
                Connect
              </h3>
              <div className="flex flex-wrap gap-3">
                {siteSettings.instagram_url?.trim() && (
                  <a
                    href={siteSettings.instagram_url.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-white hover:text-[#1B4332]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    Instagram
                  </a>
                )}
                {siteSettings.youtube_url?.trim() && (
                  <a
                    href={siteSettings.youtube_url.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-white hover:text-[#1B4332]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3v6Z" />
                    </svg>
                    YouTube
                  </a>
                )}
                {siteSettings.facebook_url?.trim() && (
                  <a
                    href={siteSettings.facebook_url.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-white hover:text-[#1B4332]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                    Facebook
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-white/75 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <p>&copy; 2026 {siteSettings.brand_name}. All rights reserved.</p>
            <p>Indian E-Commerce Services &amp; Seller Workshops</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (bottom-right) */}
      <FloatingWhatsApp
        whatsappNumber={siteSettings.whatsapp_number}
        defaultMessage={siteSettings.whatsapp_default_message}
      />
    </div>
  );
}
