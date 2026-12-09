"use client";

import { WorkshopCountdown } from "@/components/WorkshopCountdown";
import { formatINR } from "@/components/WorkshopEnrollModal";
import { normalizePlatforms } from "@/lib/normalizers";
import {
  Course,
  FaqItem,
  ResultItem,
  ReviewItem,
  Service,
  SiteSettings,
  SubServiceItem,
} from "@/types/database";
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Globe,
  HelpCircle,
  ImagePlus,
  IndianRupee,
  LayoutGrid,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";

interface AdminDashboardProps {
  initialServices: Service[];
  initialCourses: Course[];
  initialResults: ResultItem[];
  initialReviews: ReviewItem[];
  initialFaqs: FaqItem[];
  initialSettings: SiteSettings;
  initialErrors?: string[];
}

type AdminTab =
  | "services"
  | "courses"
  | "results"
  | "reviews"
  | "faqs"
  | "home"
  | "settings"
  | "legal";

interface ServiceFormState {
  id?: string;
  title: string;
  description: string;
  platformsText: string;
  price_label: string;
  display_order: number;
  image_url: string;
  sub_services: SubServiceItem[];
  is_highlight: boolean;
  is_active: boolean;
}

interface CourseFormState {
  id?: string;
  title: string;
  description: string;
  price: number;
  type: "workshop" | "course";
  access_link: string;
  display_order: number;
  image_url: string;
  is_active: boolean;
  countdown_enabled: boolean;
  countdown_target: string | null;
  countdown_show_days: boolean;
  countdown_show_hours: boolean;
  countdown_show_minutes: boolean;
  countdown_show_seconds: boolean;
  countdown_label: string;
}

interface ResultFormState {
  id?: string;
  title: string;
  description: string;
  display_order: number;
  image_url: string;
  is_active: boolean;
}

interface FaqFormState {
  id?: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
}

const EMPTY_SERVICE_FORM: ServiceFormState = {
  title: "",
  description: "",
  platformsText: "Amazon, Flipkart, Meesho",
  price_label: "Starts at ₹4,999",
  display_order: 0,
  image_url: "",
  sub_services: [{ title: "", detail: "" }],
  is_highlight: false,
  is_active: true,
};

const EMPTY_COURSE_FORM: CourseFormState = {
  title: "",
  description: "",
  price: 999,
  type: "workshop",
  access_link: "",
  display_order: 0,
  image_url: "",
  is_active: true,
  countdown_enabled: false,
  countdown_target: null,
  countdown_show_days: true,
  countdown_show_hours: true,
  countdown_show_minutes: true,
  countdown_show_seconds: true,
  countdown_label: "left to start",
};

const EMPTY_RESULT_FORM: ResultFormState = {
  title: "",
  description: "",
  display_order: 0,
  image_url: "",
  is_active: true,
};

const EMPTY_FAQ_FORM: FaqFormState = {
  question: "",
  answer: "",
  display_order: 0,
  is_active: true,
};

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

function isoToLocalDatetimeInput(isoString: string | null | undefined): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function localDatetimeInputToIso(localValue: string): string | null {
  if (!localValue.trim()) return null;
  const date = new Date(localValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function AdminDashboard({
  initialServices,
  initialCourses,
  initialResults,
  initialReviews,
  initialFaqs,
  initialSettings,
  initialErrors = [],
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("services");
  const [loadErrors, setLoadErrors] = useState<string[]>(initialErrors);
  const [refreshingData, setRefreshingData] = useState(false);

  // Services state
  const [services, setServices] = useState<Service[]>(initialServices);
  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [serviceForm, setServiceForm] =
    useState<ServiceFormState>(EMPTY_SERVICE_FORM);
  const [savingService, setSavingService] = useState(false);
  const [uploadingServiceImage, setUploadingServiceImage] = useState(false);

  // Courses state
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [courseForm, setCourseForm] =
    useState<CourseFormState>(EMPTY_COURSE_FORM);
  const [savingCourse, setSavingCourse] = useState(false);
  const [uploadingCourseImage, setUploadingCourseImage] = useState(false);

  // Results state
  const [results, setResults] = useState<ResultItem[]>(initialResults);
  const [resultFormOpen, setResultFormOpen] = useState(false);
  const [resultForm, setResultForm] =
    useState<ResultFormState>(EMPTY_RESULT_FORM);
  const [savingResult, setSavingResult] = useState(false);
  const [uploadingResultImage, setUploadingResultImage] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);

  // FAQs state
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [faqFormOpen, setFaqFormOpen] = useState(false);
  const [faqForm, setFaqForm] = useState<FaqFormState>(EMPTY_FAQ_FORM);
  const [savingFaq, setSavingFaq] = useState(false);

  // Settings state
  const [settingsForm, setSettingsForm] =
    useState<SiteSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);
  const [uploadingBannerKey, setUploadingBannerKey] = useState<string | null>(
    null
  );

  const fetchAdminEndpoint = async <T,>(
    url: string,
    label: string
  ): Promise<{ ok: true; data: T } | { ok: false; error: string }> => {
    try {
      const res = await fetch(url, { cache: "no-store" });
      const data = (await res.json()) as T & { error?: string };
      if (!res.ok) {
        return {
          ok: false,
          error: `${label} (${url}): ${data?.error || `HTTP ${res.status}`}`,
        };
      }
      return {
        ok: true,
        data,
      };
    } catch (err) {
      return {
        ok: false,
        error: `${label} (${url}): ${
          err instanceof Error ? err.message : "Network request failed."
        }`,
      };
    }
  };

  const fetchAllAdminSnapshot = useCallback(async () => {
    const errors: string[] = [];

    const [
      servicesRes,
      coursesRes,
      resultsRes,
      reviewsRes,
      faqsRes,
      settingsRes,
    ] = await Promise.all([
      fetchAdminEndpoint<{ services?: Service[] }>(
        "/api/admin/services",
        "Services"
      ),
      fetchAdminEndpoint<{ courses?: Course[] }>(
        "/api/admin/courses",
        "Workshops & Courses"
      ),
      fetchAdminEndpoint<{ results?: ResultItem[] }>(
        "/api/admin/results",
        "Our Results"
      ),
      fetchAdminEndpoint<{ reviews?: ReviewItem[] }>(
        "/api/admin/reviews",
        "Reviews"
      ),
      fetchAdminEndpoint<{ faqs?: FaqItem[] }>("/api/admin/faqs", "FAQs"),
      fetchAdminEndpoint<{ settings?: SiteSettings }>(
        "/api/admin/settings",
        "Site Settings"
      ),
    ]);

    if (!servicesRes.ok) errors.push(servicesRes.error);
    if (!coursesRes.ok) errors.push(coursesRes.error);
    if (!resultsRes.ok) errors.push(resultsRes.error);
    if (!reviewsRes.ok) errors.push(reviewsRes.error);
    if (!faqsRes.ok) errors.push(faqsRes.error);
    if (!settingsRes.ok) errors.push(settingsRes.error);

    return {
      services:
        servicesRes.ok && Array.isArray(servicesRes.data.services)
          ? servicesRes.data.services
          : null,
      courses:
        coursesRes.ok && Array.isArray(coursesRes.data.courses)
          ? coursesRes.data.courses
          : null,
      results:
        resultsRes.ok && Array.isArray(resultsRes.data.results)
          ? resultsRes.data.results
          : null,
      reviews:
        reviewsRes.ok && Array.isArray(reviewsRes.data.reviews)
          ? reviewsRes.data.reviews
          : null,
      faqs:
        faqsRes.ok && Array.isArray(faqsRes.data.faqs)
          ? faqsRes.data.faqs
          : null,
      settings:
        settingsRes.ok && settingsRes.data.settings
          ? settingsRes.data.settings
          : null,
      errors,
    };
  }, []);

  const refreshAdminData = useCallback(async () => {
    setRefreshingData(true);
    try {
      const snapshot = await fetchAllAdminSnapshot();
      if (snapshot.services) setServices(snapshot.services);
      if (snapshot.courses) setCourses(snapshot.courses);
      if (snapshot.results) setResults(snapshot.results);
      if (snapshot.reviews) setReviews(snapshot.reviews);
      if (snapshot.faqs) setFaqs(snapshot.faqs);
      if (snapshot.settings) setSettingsForm(snapshot.settings);
      setLoadErrors(snapshot.errors);
    } finally {
      setRefreshingData(false);
    }
  }, [fetchAllAdminSnapshot]);

  useEffect(() => {
    let active = true;
    void fetchAllAdminSnapshot().then((snapshot) => {
      if (!active) return;
      if (snapshot.services) setServices(snapshot.services);
      if (snapshot.courses) setCourses(snapshot.courses);
      if (snapshot.results) setResults(snapshot.results);
      if (snapshot.reviews) setReviews(snapshot.reviews);
      if (snapshot.faqs) setFaqs(snapshot.faqs);
      if (snapshot.settings) setSettingsForm(snapshot.settings);
      setLoadErrors(snapshot.errors);
    });
    return () => {
      active = false;
    };
  }, [fetchAllAdminSnapshot]);

  // Global status banner
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showSuccess = (text: string) => setNotice({ type: "success", text });
  const showError = (text: string) => setNotice({ type: "error", text });

  // Image Upload helper (Supabase Storage bucket `media`)
  const uploadImage = async (
    file: File,
    folder: "services" | "courses" | "results" | "brand"
  ): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    const data = (await res.json()) as { publicUrl?: string; error?: string };
    if (!res.ok || !data.publicUrl) {
      throw new Error(data.error || "Image upload failed.");
    }
    return data.publicUrl;
  };

  // --- SERVICES HANDLERS ---
  const openNewService = () => {
    setNotice(null);
    setServiceForm({
      ...EMPTY_SERVICE_FORM,
      display_order: services.length + 1,
    });
    setServiceFormOpen(true);
  };

  const openEditService = (service: Service) => {
    setNotice(null);
    const safePlatforms = normalizePlatforms(service.platforms);
    const safeSubServices = Array.isArray(service.sub_services)
      ? service.sub_services
      : [];
    setServiceForm({
      id: service.id,
      title: service.title,
      description: service.description,
      platformsText: safePlatforms.join(", "),
      price_label: service.price_label,
      display_order: service.display_order,
      image_url: service.image_url ?? "",
      sub_services:
        safeSubServices.length > 0
          ? safeSubServices.map((s) => ({ ...s }))
          : [{ title: "", detail: "" }],
      is_highlight: service.is_highlight,
      is_active: service.is_active,
    });
    setServiceFormOpen(true);
  };

  const handleServiceImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setUploadingServiceImage(true);
    try {
      const url = await uploadImage(file, "services");
      if (url) {
        setServiceForm((prev) => ({ ...prev, image_url: url }));
        showSuccess("Service image uploaded to media bucket.");
      }
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to upload service image."
      );
    } finally {
      setUploadingServiceImage(false);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingService(true);

    try {
      const platforms = normalizePlatforms(serviceForm.platformsText);

      const sub_services = serviceForm.sub_services
        .map((s) => ({ title: s.title.trim(), detail: s.detail.trim() }))
        .filter((s) => s.title.length > 0);

      const payload = {
        id: serviceForm.id,
        title: serviceForm.title.trim(),
        description: serviceForm.description.trim(),
        platforms,
        price_label: serviceForm.price_label.trim(),
        display_order: Number(serviceForm.display_order) || 0,
        image_url: serviceForm.image_url.trim() || null,
        sub_services,
        is_highlight: serviceForm.is_highlight,
        is_active: serviceForm.is_active,
      };

      const res = await fetch("/api/admin/services", {
        method: serviceForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { service?: Service; error?: string };
      if (!res.ok || !data.service) {
        showError(data.error || "Failed to save service.");
        return;
      }

      const saved = data.service;
      setServices((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        const updated = exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.display_order - b.display_order);
      });
      setServiceFormOpen(false);
      showSuccess(
        serviceForm.id
          ? "Service updated successfully."
          : "Service created successfully."
      );
      router.refresh();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to save service.");
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleServiceActive = async (service: Service) => {
    setNotice(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: service.id, is_active: !service.is_active }),
      });
      const data = (await res.json()) as { service?: Service; error?: string };
      if (!res.ok || !data.service) {
        showError(data.error || "Failed to toggle service status.");
        return;
      }
      setServices((prev) =>
        prev.map((item) => (item.id === service.id ? data.service! : item))
      );
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to toggle service status."
      );
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/services?id=${encodeURIComponent(serviceId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        showError(data.error || "Failed to delete service.");
        return;
      }
      setServices((prev) => prev.filter((item) => item.id !== serviceId));
      showSuccess("Service deleted.");
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to delete service."
      );
    }
  };

  // --- COURSES HANDLERS ---
  const openNewCourse = () => {
    setNotice(null);
    setCourseForm({
      ...EMPTY_COURSE_FORM,
      display_order: courses.length + 1,
    });
    setCourseFormOpen(true);
  };

  const openEditCourse = (course: Course) => {
    setNotice(null);
    const normalizedType =
      course.type.toLowerCase() === "course" ||
      course.type.toLowerCase().includes("recorded")
        ? "course"
        : "workshop";

    setCourseForm({
      id: course.id,
      title: course.title,
      description: course.description,
      price: course.price,
      type: normalizedType,
      access_link: course.access_link ?? "",
      display_order: course.display_order,
      image_url: course.image_url ?? "",
      is_active: course.is_active,
      countdown_enabled: Boolean(course.countdown_enabled),
      countdown_target: course.countdown_target ?? null,
      countdown_show_days: course.countdown_show_days !== false,
      countdown_show_hours: course.countdown_show_hours !== false,
      countdown_show_minutes: course.countdown_show_minutes !== false,
      countdown_show_seconds: course.countdown_show_seconds !== false,
      countdown_label: course.countdown_label || "left to start",
    });
    setCourseFormOpen(true);
  };

  const handleCourseImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setUploadingCourseImage(true);
    try {
      const url = await uploadImage(file, "courses");
      if (url) {
        setCourseForm((prev) => ({ ...prev, image_url: url }));
        showSuccess("Course image uploaded to media bucket.");
      }
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to upload course image."
      );
    } finally {
      setUploadingCourseImage(false);
    }
  };

  const handleSaveCourse = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingCourse(true);

    try {
      const payload = {
        id: courseForm.id,
        title: courseForm.title.trim(),
        description: courseForm.description.trim(),
        price: Number(courseForm.price) || 0,
        type: courseForm.type,
        access_link: courseForm.access_link.trim() || null,
        display_order: Number(courseForm.display_order) || 0,
        image_url: courseForm.image_url.trim() || null,
        is_active: courseForm.is_active,
        countdown_enabled: Boolean(courseForm.countdown_enabled),
        countdown_target: courseForm.countdown_target,
        countdown_show_days: courseForm.countdown_show_days,
        countdown_show_hours: courseForm.countdown_show_hours,
        countdown_show_minutes: courseForm.countdown_show_minutes,
        countdown_show_seconds: courseForm.countdown_show_seconds,
        countdown_label:
          courseForm.countdown_label.trim() || "left to start",
      };

      const res = await fetch("/api/admin/courses", {
        method: courseForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { course?: Course; error?: string };
      if (!res.ok || !data.course) {
        showError(data.error || "Failed to save workshop/course.");
        return;
      }

      const saved = data.course;
      setCourses((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        const updated = exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.display_order - b.display_order);
      });
      setCourseFormOpen(false);
      showSuccess(
        courseForm.id
          ? "Workshop/Course updated successfully."
          : "Workshop/Course created successfully."
      );
      router.refresh();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to save course.");
    } finally {
      setSavingCourse(false);
    }
  };

  const handleToggleCourseActive = async (course: Course) => {
    setNotice(null);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: course.id, is_active: !course.is_active }),
      });
      const data = (await res.json()) as { course?: Course; error?: string };
      if (!res.ok || !data.course) {
        showError(data.error || "Failed to toggle course status.");
        return;
      }
      setCourses((prev) =>
        prev.map((item) => (item.id === course.id ? data.course! : item))
      );
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to toggle course status."
      );
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/courses?id=${encodeURIComponent(courseId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        showError(data.error || "Failed to delete course.");
        return;
      }
      setCourses((prev) => prev.filter((item) => item.id !== courseId));
      showSuccess("Workshop/Course deleted.");
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to delete course."
      );
    }
  };

  // --- RESULTS HANDLERS ---
  const openNewResult = () => {
    setNotice(null);
    setResultForm({
      ...EMPTY_RESULT_FORM,
      display_order: results.length + 1,
    });
    setResultFormOpen(true);
  };

  const openEditResult = (item: ResultItem) => {
    setNotice(null);
    setResultForm({
      id: item.id,
      title: item.title,
      description: item.description,
      display_order: item.display_order,
      image_url: item.image_url ?? "",
      is_active: item.is_active,
    });
    setResultFormOpen(true);
  };

  const handleResultImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setUploadingResultImage(true);
    try {
      const url = await uploadImage(file, "results");
      if (url) {
        setResultForm((prev) => ({ ...prev, image_url: url }));
        showSuccess("Result image uploaded to media bucket.");
      }
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to upload result image."
      );
    } finally {
      setUploadingResultImage(false);
    }
  };

  const handleSaveResult = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingResult(true);

    try {
      const res = await fetch("/api/admin/results", {
        method: resultForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: resultForm.id,
          title: resultForm.title.trim(),
          description: resultForm.description.trim(),
          display_order: Number(resultForm.display_order) || 0,
          image_url: resultForm.image_url.trim() || null,
          is_active: resultForm.is_active,
        }),
      });

      const data = (await res.json()) as {
        result?: ResultItem;
        error?: string;
      };
      if (!res.ok || !data.result) {
        showError(data.error || "Failed to save result.");
        return;
      }

      const saved = data.result;
      setResults((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        const updated = exists
          ? prev.map((r) => (r.id === saved.id ? saved : r))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.display_order - b.display_order);
      });
      setResultFormOpen(false);
      showSuccess(
        resultForm.id ? "Result updated successfully." : "Result added."
      );
      router.refresh();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to save result.");
    } finally {
      setSavingResult(false);
    }
  };

  const handleToggleResultActive = async (item: ResultItem) => {
    setNotice(null);
    try {
      const res = await fetch("/api/admin/results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, is_active: !item.is_active }),
      });
      const data = (await res.json()) as {
        result?: ResultItem;
        error?: string;
      };
      if (!res.ok || !data.result) {
        showError(data.error || "Failed to toggle result status.");
        return;
      }
      setResults((prev) =>
        prev.map((r) => (r.id === item.id ? data.result! : r))
      );
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to toggle result status."
      );
    }
  };

  const handleDeleteResult = async (resultId: string) => {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/results?id=${encodeURIComponent(resultId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        showError(data.error || "Failed to delete result.");
        return;
      }
      setResults((prev) => prev.filter((r) => r.id !== resultId));
      showSuccess("Result deleted.");
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to delete result."
      );
    }
  };

  // --- REVIEWS HANDLERS ---
  const handleToggleReviewApproved = async (review: ReviewItem) => {
    setNotice(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: review.id,
          is_approved: !review.is_approved,
        }),
      });
      const data = (await res.json()) as {
        review?: ReviewItem;
        error?: string;
      };
      if (!res.ok || !data.review) {
        showError(data.error || "Failed to update review status.");
        return;
      }
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? data.review! : r))
      );
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to update review."
      );
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/reviews?id=${encodeURIComponent(reviewId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        showError(data.error || "Failed to delete review.");
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showSuccess("Review deleted.");
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to delete review."
      );
    }
  };

  // --- FAQS HANDLERS ---
  const openNewFaq = () => {
    setNotice(null);
    setFaqForm({
      ...EMPTY_FAQ_FORM,
      display_order: faqs.length + 1,
    });
    setFaqFormOpen(true);
  };

  const openEditFaq = (faq: FaqItem) => {
    setNotice(null);
    setFaqForm({
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      display_order: faq.display_order,
      is_active: faq.is_active,
    });
    setFaqFormOpen(true);
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingFaq(true);

    try {
      const res = await fetch("/api/admin/faqs", {
        method: faqForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: faqForm.id,
          question: faqForm.question.trim(),
          answer: faqForm.answer.trim(),
          display_order: Number(faqForm.display_order) || 0,
          is_active: faqForm.is_active,
        }),
      });

      const data = (await res.json()) as { faq?: FaqItem; error?: string };
      if (!res.ok || !data.faq) {
        showError(data.error || "Failed to save FAQ.");
        return;
      }

      const saved = data.faq;
      setFaqs((prev) => {
        const exists = prev.some((f) => f.id === saved.id);
        const updated = exists
          ? prev.map((f) => (f.id === saved.id ? saved : f))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.display_order - b.display_order);
      });
      setFaqFormOpen(false);
      showSuccess(faqForm.id ? "FAQ updated." : "FAQ added.");
      router.refresh();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to save FAQ.");
    } finally {
      setSavingFaq(false);
    }
  };

  const handleToggleFaqActive = async (faq: FaqItem) => {
    setNotice(null);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: faq.id, is_active: !faq.is_active }),
      });
      const data = (await res.json()) as { faq?: FaqItem; error?: string };
      if (!res.ok || !data.faq) {
        showError(data.error || "Failed to toggle FAQ status.");
        return;
      }
      setFaqs((prev) =>
        prev.map((f) => (f.id === faq.id ? data.faq! : f))
      );
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to toggle FAQ status."
      );
    }
  };

  const handleDeleteFaq = async (faqId: string) => {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/faqs?id=${encodeURIComponent(faqId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        showError(data.error || "Failed to delete FAQ.");
        return;
      }
      setFaqs((prev) => prev.filter((f) => f.id !== faqId));
      showSuccess("FAQ deleted.");
      router.refresh();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to delete FAQ.");
    }
  };

  // --- SITE SETTINGS HANDLERS ---
  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setUploadingLogo(true);
    try {
      const url = await uploadImage(file, "brand");
      if (url) {
        setSettingsForm((p) => ({ ...p, logo_url: url }));
        showSuccess("Brand logo uploaded! Click Save Site Settings to publish.");
      }
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to upload brand logo."
      );
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleHeroImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setUploadingHeroImage(true);
    try {
      const url = await uploadImage(file, "brand");
      if (url) {
        setSettingsForm((p) => ({ ...p, hero_image_url: url }));
        showSuccess("Hero image uploaded! Click Save Home Page to publish.");
      }
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to upload hero image."
      );
    } finally {
      setUploadingHeroImage(false);
    }
  };

  const handleSectionBannerUpload = async (
    key:
      | "services_banner_image_url"
      | "results_banner_image_url"
      | "workshops_banner_image_url",
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setUploadingBannerKey(key);
    try {
      const url = await uploadImage(file, "brand");
      if (url) {
        setSettingsForm((p) => ({
          ...p,
          home_sections_content: {
            ...p.home_sections_content,
            [key]: url,
          },
        }));
        showSuccess(
          "Section banner uploaded! Click Save Home Page to publish."
        );
      }
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : "Failed to upload section banner image."
      );
    } finally {
      setUploadingBannerKey(null);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingSettings(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });

      const data = (await res.json()) as {
        settings?: SiteSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        showError(data.error || "Failed to update site settings.");
        return;
      }

      setSettingsForm(data.settings);
      showSuccess("Site settings saved.");
      router.refresh();
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Failed to update site settings."
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Briefcase }[] = [
    { id: "services", label: "Services", icon: Briefcase },
    { id: "courses", label: "Workshops & Courses", icon: BookOpen },
    { id: "results", label: "Our Results", icon: Trophy },
    { id: "reviews", label: "Reviews", icon: MessageSquare },
    { id: "faqs", label: "FAQs", icon: HelpCircle },
    { id: "home", label: "Home Page", icon: LayoutGrid },
    { id: "settings", label: "Site Settings", icon: Settings },
    { id: "legal", label: "Pages & Legal", icon: FileText },
  ];

  const toggleCourseCountdownUnit = (
    key:
      | "countdown_show_days"
      | "countdown_show_hours"
      | "countdown_show_minutes"
      | "countdown_show_seconds"
  ) => {
    setCourseForm((p) => {
      const currentVal = Boolean(p[key]);
      const enabledCount = [
        p.countdown_show_days,
        p.countdown_show_hours,
        p.countdown_show_minutes,
        p.countdown_show_seconds,
      ].filter(Boolean).length;

      if (currentVal && enabledCount <= 1) {
        return p;
      }

      return { ...p, [key]: !currentVal };
    });
  };

  return (
    <div>
      {/* Header — Pure White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F5F1EB] px-3.5 py-1 text-xs font-semibold text-[#1B4332]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Protected Admin Portal
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#1F2933]">
                {settingsForm.brand_name || "Kivanto"} Admin Console
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void refreshAdminData()}
              disabled={refreshingData}
              className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-[#D9D4CC] bg-white px-4 py-2 text-xs font-semibold text-[#1F2933] transition-colors hover:bg-[#F5F1EB] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#1B4332] ${
                  refreshingData ? "animate-spin" : ""
                }`}
              />
              {refreshingData ? "Refreshing..." : "Refresh Data"}
            </button>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setNotice(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    active
                      ? "bg-[#1B4332] text-white"
                      : "border border-[#E5E0D8] bg-[#F5F1EB] text-[#1F2933] hover:border-[#1B4332]/40 hover:bg-[#EDE7DE]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Admin Workspace — Warm Beige */}
      <section className="bg-[#F5F1EB] py-10">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          {loadErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-xs text-red-800"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div className="space-y-1.5">
                    <p className="font-semibold text-red-900">
                      Failed to load some admin data from Supabase:
                    </p>
                    <ul className="list-disc space-y-1 pl-4 text-red-700">
                      {loadErrors.map((errMsg, idx) => (
                        <li key={`${idx}-${errMsg}`}>{errMsg}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshAdminData()}
                  disabled={refreshingData}
                  className="shrink-0 cursor-pointer rounded-full border border-red-300 bg-white px-3 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {notice && (
            <div
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${
                notice.type === "success"
                  ? "border-[#1B4332]/25 bg-white text-[#1B4332]"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <div className="flex items-center gap-2">
                {notice.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{notice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="cursor-pointer rounded p-1 hover:bg-[#F5F1EB]"
                aria-label="Dismiss notice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* TAB 1: SERVICES MANAGER */}
          {activeTab === "services" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1F2933]">
                    Services ({services.length})
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Manage service cards, images, pricing, and sub-services
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewService}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
                >
                  <Plus className="h-4 w-4" />
                  Add Service
                </button>
              </div>

              {serviceFormOpen && (
                <form
                  onSubmit={handleSaveService}
                  className="space-y-5 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                    <h3 className="text-lg font-bold text-[#1F2933]">
                      {serviceForm.id ? "Edit Service" : "Create New Service"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setServiceFormOpen(false)}
                      className="cursor-pointer rounded-lg p-1.5 text-[#52606D] hover:bg-[#F5F1EB]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Service Title
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.title}
                        onChange={(e) =>
                          setServiceForm((p) => ({ ...p, title: e.target.value }))
                        }
                        placeholder="Marketplace Onboarding & Launch"
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Price Label
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.price_label}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            price_label: e.target.value,
                          }))
                        }
                        placeholder="Starts at ₹4,999"
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={serviceForm.description}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Platforms (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={serviceForm.platformsText}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            platformsText: e.target.value,
                          }))
                        }
                        placeholder="Amazon, Flipkart, Meesho, Shopsy"
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        value={serviceForm.display_order}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            display_order: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    {/* Image Uploader + URL */}
                    <div className="space-y-2 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Cover Image (Upload to Supabase `media` bucket or paste
                        URL)
                      </label>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-4 py-2.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white">
                          {uploadingServiceImage ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <ImagePlus className="h-4 w-4" />
                              Upload Image
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleServiceImageUpload}
                            disabled={uploadingServiceImage}
                            className="hidden"
                          />
                        </label>

                        <input
                          type="url"
                          value={serviceForm.image_url}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              image_url: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>

                      {serviceForm.image_url && (
                        <div className="relative mt-2 h-28 w-48 overflow-hidden rounded-xl border border-[#E5E0D8]">
                          <Image
                            src={serviceForm.image_url}
                            alt="Service preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1F2933]">
                        <input
                          type="checkbox"
                          checked={serviceForm.is_active}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              is_active: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#1B4332]"
                        />
                        Active (Visible on website)
                      </label>

                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1F2933]">
                        <input
                          type="checkbox"
                          checked={serviceForm.is_highlight}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              is_highlight: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#1B4332]"
                        />
                        Featured Highlight
                      </label>
                    </div>
                  </div>

                  {/* Dynamic Sub-Services Editor */}
                  <div className="space-y-3 border-t border-[#E5E0D8] pt-5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-[#1F2933]">
                        Sub-Services Deliverables
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setServiceForm((p) => ({
                            ...p,
                            sub_services: [
                              ...p.sub_services,
                              { title: "", detail: "" },
                            ],
                          }))
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1B4332] px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Sub-Service
                      </button>
                    </div>

                    <div className="space-y-3">
                      {serviceForm.sub_services.map((sub, idx) => (
                        <div
                          key={idx}
                          className="grid gap-3 rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-3.5 sm:grid-cols-[1fr_1.5fr_auto]"
                        >
                          <input
                            type="text"
                            placeholder="Sub-service title"
                            value={sub.title}
                            onChange={(e) =>
                              setServiceForm((p) => ({
                                ...p,
                                sub_services: p.sub_services.map((item, i) =>
                                  i === idx
                                    ? { ...item, title: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="rounded-xl border border-[#D9D4CC] bg-white px-3 py-2 text-xs text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Deliverable detail"
                            value={sub.detail}
                            onChange={(e) =>
                              setServiceForm((p) => ({
                                ...p,
                                sub_services: p.sub_services.map((item, i) =>
                                  i === idx
                                    ? { ...item, detail: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="rounded-xl border border-[#D9D4CC] bg-white px-3 py-2 text-xs text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setServiceForm((p) => ({
                                ...p,
                                sub_services: p.sub_services.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            aria-label="Remove sub-service"
                            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#E5E0D8] bg-white px-3 py-2 text-xs text-red-600 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => setServiceFormOpen(false)}
                      className="cursor-pointer rounded-full border border-[#D9D4CC] px-5 py-2.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingService}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143326] disabled:opacity-60"
                    >
                      {savingService ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          Save Service
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Services List */}
              <div className="grid gap-4">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      {service.image_url && (
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D8] bg-[#F5F1EB]">
                          <Image
                            src={service.image_url}
                            alt={service.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                            #{service.display_order}
                          </span>
                          <h3 className="text-base font-bold text-[#1F2933]">
                            {service.title}
                          </h3>
                          <span className="text-xs font-semibold text-[#52606D]">
                            &bull; {service.price_label}
                          </span>
                        </div>
                        <p className="line-clamp-1 text-xs text-[#52606D]">
                          {service.description}
                        </p>
                        <p className="text-[11px] text-[#52606D]">
                          {Array.isArray(service.sub_services)
                            ? service.sub_services.length
                            : 0}{" "}
                          sub-services &bull;{" "}
                          {normalizePlatforms(service.platforms).join(", ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleServiceActive(service)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          service.is_active
                            ? "bg-[#1B4332] text-white hover:bg-[#143326]"
                            : "bg-[#F5F1EB] text-[#52606D] hover:bg-[#E5E0D8]"
                        }`}
                      >
                        {service.is_active ? "Active" : "Inactive"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditService(service)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9D4CC] px-3.5 py-1.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteService(service.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: WORKSHOPS & COURSES MANAGER */}
          {activeTab === "courses" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1F2933]">
                    Workshops &amp; Courses ({courses.length})
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Manage courses, pricing (₹), WhatsApp group links, and cover
                    images
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewCourse}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
                >
                  <Plus className="h-4 w-4" />
                  Add Workshop / Course
                </button>
              </div>

              {courseFormOpen && (
                <form
                  onSubmit={handleSaveCourse}
                  className="space-y-5 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                    <h3 className="text-lg font-bold text-[#1F2933]">
                      {courseForm.id
                        ? "Edit Workshop / Course"
                        : "Create Workshop / Course"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCourseFormOpen(false)}
                      className="cursor-pointer rounded-lg p-1.5 text-[#52606D] hover:bg-[#F5F1EB]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        value={courseForm.title}
                        onChange={(e) =>
                          setCourseForm((p) => ({ ...p, title: e.target.value }))
                        }
                        placeholder="Amazon & Flipkart 0-to-100 Orders Bootcamp"
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={courseForm.description}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Price (INR ₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={courseForm.price}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            price: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Type
                      </label>
                      <select
                        value={courseForm.type}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            type:
                              e.target.value === "course"
                                ? "course"
                                : "workshop",
                          }))
                        }
                        className="w-full cursor-pointer rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      >
                        <option value="workshop">workshop</option>
                        <option value="course">course</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        WhatsApp Group / Channel Link (Post-Payment Redirect)
                      </label>
                      <input
                        type="url"
                        value={courseForm.access_link}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            access_link: e.target.value,
                          }))
                        }
                        placeholder="https://chat.whatsapp.com/... or https://whatsapp.com/channel/..."
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        value={courseForm.display_order}
                        onChange={(e) =>
                          setCourseForm((p) => ({
                            ...p,
                            display_order: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    {/* Image Uploader */}
                    <div className="space-y-2 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Cover Image (Upload to Supabase `media` bucket or paste
                        URL)
                      </label>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-4 py-2.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white">
                          {uploadingCourseImage ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <ImagePlus className="h-4 w-4" />
                              Upload Image
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCourseImageUpload}
                            disabled={uploadingCourseImage}
                            className="hidden"
                          />
                        </label>

                        <input
                          type="url"
                          value={courseForm.image_url}
                          onChange={(e) =>
                            setCourseForm((p) => ({
                              ...p,
                              image_url: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>

                      {courseForm.image_url && (
                        <div className="relative mt-2 h-28 w-48 overflow-hidden rounded-xl border border-[#E5E0D8]">
                          <Image
                            src={courseForm.image_url}
                            alt="Course preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>

                    {/* Per-Workshop Countdown Timer Controls */}
                    <div className="sm:col-span-2 space-y-4 rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-[#1B4332]" />
                          <div>
                            <p className="text-sm font-semibold text-[#1F2933]">
                              Countdown Timer
                            </p>
                            <p className="text-xs text-[#52606D]">
                              Show a live badge on this workshop&apos;s card
                              thumbnail.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(courseForm.countdown_enabled)}
                          aria-label="Show Countdown on Card"
                          onClick={() =>
                            setCourseForm((p) => ({
                              ...p,
                              countdown_enabled: !p.countdown_enabled,
                            }))
                          }
                          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                            courseForm.countdown_enabled
                              ? "bg-[#1B4332]"
                              : "bg-[#D9D4CC]"
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                              courseForm.countdown_enabled
                                ? "translate-x-6"
                                : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="course-countdown-target"
                            className="block text-xs font-medium text-[#1F2933]"
                          >
                            Workshop Start Date &amp; Time
                          </label>
                          <input
                            id="course-countdown-target"
                            type="datetime-local"
                            value={isoToLocalDatetimeInput(
                              courseForm.countdown_target
                            )}
                            onChange={(e) =>
                              setCourseForm((p) => ({
                                ...p,
                                countdown_target: localDatetimeInputToIso(
                                  e.target.value
                                ),
                              }))
                            }
                            className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="course-countdown-label"
                            className="block text-xs font-medium text-[#1F2933]"
                          >
                            Label Text
                          </label>
                          <input
                            id="course-countdown-label"
                            type="text"
                            value={courseForm.countdown_label}
                            onChange={(e) =>
                              setCourseForm((p) => ({
                                ...p,
                                countdown_label: e.target.value,
                              }))
                            }
                            placeholder="left to start"
                            className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#1F2933]">
                          Visible Units (at least 1 unit required)
                        </p>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {(
                            [
                              { key: "countdown_show_days", label: "Days (d)" },
                              { key: "countdown_show_hours", label: "Hours (h)" },
                              {
                                key: "countdown_show_minutes",
                                label: "Minutes (m)",
                              },
                              {
                                key: "countdown_show_seconds",
                                label: "Seconds (sec)",
                              },
                            ] as const
                          ).map((unit) => {
                            const checked = Boolean(courseForm[unit.key]);
                            return (
                              <label
                                key={unit.key}
                                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                                  checked
                                    ? "border-[#1B4332] bg-[#F5F1EB] text-[#1B4332]"
                                    : "border-[#D9D4CC] bg-white text-[#52606D]"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    toggleCourseCountdownUnit(unit.key)
                                  }
                                  className="h-4 w-4 cursor-pointer accent-[#1B4332]"
                                />
                                <span>{unit.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E0D8] pt-3">
                        <span className="text-xs font-semibold text-[#52606D]">
                          Thumbnail Badge Preview:
                        </span>
                        <WorkshopCountdown
                          enabled={courseForm.countdown_enabled}
                          targetDate={courseForm.countdown_target}
                          showDays={courseForm.countdown_show_days}
                          showHours={courseForm.countdown_show_hours}
                          showMinutes={courseForm.countdown_show_minutes}
                          showSeconds={courseForm.countdown_show_seconds}
                          label={courseForm.countdown_label}
                          variant="preview"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1F2933]">
                        <input
                          type="checkbox"
                          checked={courseForm.is_active}
                          onChange={(e) =>
                            setCourseForm((p) => ({
                              ...p,
                              is_active: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#1B4332]"
                        />
                        Active (Visible on website)
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => setCourseFormOpen(false)}
                      className="cursor-pointer rounded-full border border-[#D9D4CC] px-5 py-2.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingCourse}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143326] disabled:opacity-60"
                    >
                      {savingCourse ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          Save Course
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Courses List */}
              <div className="grid gap-4">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      {course.image_url && (
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D8] bg-[#F5F1EB]">
                          <Image
                            src={course.image_url}
                            alt={course.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#1B4332]">
                            {course.type}
                          </span>
                          <h3 className="text-base font-bold text-[#1F2933]">
                            {course.title}
                          </h3>
                          <span className="inline-flex items-center text-xs font-bold text-[#1B4332]">
                            <IndianRupee className="h-3 w-3" />
                            {formatINR(course.price)}
                          </span>
                          {course.countdown_enabled && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[10px] font-semibold text-[#1B4332]">
                              <Clock className="h-3 w-3" />
                              Countdown ON
                            </span>
                          )}
                        </div>
                        <p className="line-clamp-1 text-xs text-[#52606D]">
                          {course.description}
                        </p>
                        <p className="text-[11px] text-[#52606D]">
                          Order #{course.display_order} &bull;{" "}
                          {course.access_link || "No WhatsApp group link yet"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleCourseActive(course)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          course.is_active
                            ? "bg-[#1B4332] text-white hover:bg-[#143326]"
                            : "bg-[#F5F1EB] text-[#52606D] hover:bg-[#E5E0D8]"
                        }`}
                      >
                        {course.is_active ? "Active" : "Inactive"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditCourse(course)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9D4CC] px-3.5 py-1.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: OUR RESULTS MANAGER */}
          {activeTab === "results" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1F2933]">
                    Our Results ({results.length})
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Manage outcome cards displayed in the &ldquo;Our
                    Results&rdquo; section on the homepage
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewResult}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
                >
                  <Plus className="h-4 w-4" />
                  Add Result
                </button>
              </div>

              {resultFormOpen && (
                <form
                  onSubmit={handleSaveResult}
                  className="space-y-5 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                    <h3 className="text-lg font-bold text-[#1F2933]">
                      {resultForm.id ? "Edit Result" : "Add New Result"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setResultFormOpen(false)}
                      className="cursor-pointer rounded-lg p-1.5 text-[#52606D] hover:bg-[#F5F1EB]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Result Title
                      </label>
                      <input
                        type="text"
                        required
                        value={resultForm.title}
                        onChange={(e) =>
                          setResultForm((p) => ({ ...p, title: e.target.value }))
                        }
                        placeholder="3.4x Revenue Growth in 90 Days"
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        value={resultForm.display_order}
                        onChange={(e) =>
                          setResultForm((p) => ({
                            ...p,
                            display_order: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={resultForm.description}
                        onChange={(e) =>
                          setResultForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Result Image (Upload to Supabase `media` bucket or paste
                        URL)
                      </label>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-4 py-2.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white">
                          {uploadingResultImage ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <ImagePlus className="h-4 w-4" />
                              Upload Image
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleResultImageUpload}
                            disabled={uploadingResultImage}
                            className="hidden"
                          />
                        </label>

                        <input
                          type="url"
                          value={resultForm.image_url}
                          onChange={(e) =>
                            setResultForm((p) => ({
                              ...p,
                              image_url: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                      </div>

                      {resultForm.image_url && (
                        <div className="relative mt-2 h-28 w-48 overflow-hidden rounded-xl border border-[#E5E0D8]">
                          <Image
                            src={resultForm.image_url}
                            alt="Result preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1F2933]">
                        <input
                          type="checkbox"
                          checked={resultForm.is_active}
                          onChange={(e) =>
                            setResultForm((p) => ({
                              ...p,
                              is_active: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#1B4332]"
                        />
                        Active (Visible on website)
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => setResultFormOpen(false)}
                      className="cursor-pointer rounded-full border border-[#D9D4CC] px-5 py-2.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingResult}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143326] disabled:opacity-60"
                    >
                      {savingResult ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          Save Result
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {results.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      {item.image_url && (
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D8] bg-[#F5F1EB]">
                          <Image
                            src={item.image_url}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                            #{item.display_order}
                          </span>
                          <h3 className="text-base font-bold text-[#1F2933]">
                            {item.title}
                          </h3>
                        </div>
                        <p className="line-clamp-2 text-xs text-[#52606D]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleResultActive(item)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          item.is_active
                            ? "bg-[#1B4332] text-white hover:bg-[#143326]"
                            : "bg-[#F5F1EB] text-[#52606D] hover:bg-[#E5E0D8]"
                        }`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditResult(item)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9D4CC] px-3.5 py-1.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteResult(item.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: REVIEWS MODERATION */}
          {activeTab === "reviews" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#1F2933]">
                  Customer Reviews ({reviews.length})
                </h2>
                <p className="text-xs text-[#52606D]">
                  Approve, hide, or delete customer reviews submitted on the
                  website
                </p>
              </div>

              {reviews.length === 0 ? (
                <div className="rounded-3xl border border-[#E5E0D8] bg-white p-10 text-center text-sm text-[#52606D]">
                  No reviews submitted yet.
                </div>
              ) : (
                <div className="grid gap-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((starIndex) => (
                              <Star
                                key={starIndex}
                                className={`h-3.5 w-3.5 ${
                                  review.rating >= starIndex
                                    ? "fill-[#1B4332] text-[#1B4332]"
                                    : "text-[#D9D4CC]"
                                }`}
                              />
                            ))}
                          </div>
                          <h3 className="text-sm font-bold text-[#1F2933]">
                            {review.reviewer_name}
                          </h3>
                          {review.business_name && (
                            <span className="text-xs text-[#52606D]">
                              ({review.business_name})
                            </span>
                          )}
                          <span className="text-[11px] text-[#52606D]">
                            &bull; {formatDate(review.created_at)}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#52606D]">
                          &ldquo;{review.comment}&rdquo;
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleReviewApproved(review)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            review.is_approved
                              ? "bg-[#1B4332] text-white hover:bg-[#143326]"
                              : "bg-[#F5F1EB] text-[#52606D] hover:bg-[#E5E0D8]"
                          }`}
                        >
                          {review.is_approved ? "Approved" : "Hidden"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteReview(review.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: FAQS MANAGER */}
          {activeTab === "faqs" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1F2933]">
                    FAQs ({faqs.length})
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Add, edit, reorder, or hide frequently asked questions
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewFaq}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
                >
                  <Plus className="h-4 w-4" />
                  Add FAQ
                </button>
              </div>

              {faqFormOpen && (
                <form
                  onSubmit={handleSaveFaq}
                  className="space-y-5 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                    <h3 className="text-lg font-bold text-[#1F2933]">
                      {faqForm.id ? "Edit FAQ" : "Add New FAQ"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setFaqFormOpen(false)}
                      className="cursor-pointer rounded-lg p-1.5 text-[#52606D] hover:bg-[#F5F1EB]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Question
                      </label>
                      <input
                        type="text"
                        required
                        value={faqForm.question}
                        onChange={(e) =>
                          setFaqForm((p) => ({
                            ...p,
                            question: e.target.value,
                          }))
                        }
                        placeholder="Which Indian marketplaces does Kivanto support?"
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Answer
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={faqForm.answer}
                        onChange={(e) =>
                          setFaqForm((p) => ({ ...p, answer: e.target.value }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#1F2933]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        value={faqForm.display_order}
                        onChange={(e) =>
                          setFaqForm((p) => ({
                            ...p,
                            display_order: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-end pb-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1F2933]">
                        <input
                          type="checkbox"
                          checked={faqForm.is_active}
                          onChange={(e) =>
                            setFaqForm((p) => ({
                              ...p,
                              is_active: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-[#1B4332]"
                        />
                        Active (Visible on website)
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => setFaqFormOpen(false)}
                      className="cursor-pointer rounded-full border border-[#D9D4CC] px-5 py-2.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingFaq}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143326] disabled:opacity-60"
                    >
                      {savingFaq ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          Save FAQ
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-4">
                {faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                          #{faq.display_order}
                        </span>
                        <h3 className="text-base font-bold text-[#1F2933]">
                          {faq.question}
                        </h3>
                      </div>
                      <p className="line-clamp-2 text-xs text-[#52606D]">
                        {faq.answer}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleFaqActive(faq)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          faq.is_active
                            ? "bg-[#1B4332] text-white hover:bg-[#143326]"
                            : "bg-[#F5F1EB] text-[#52606D] hover:bg-[#E5E0D8]"
                        }`}
                      >
                        {faq.is_active ? "Active" : "Inactive"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditFaq(faq)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D9D4CC] px-3.5 py-1.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(faq.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: SITE SETTINGS */}
          {activeTab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 border-b border-[#E5E0D8] pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#1B4332]">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1F2933]">
                    Global Site Settings
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Updates brand name, logo, footer links, and floating
                    WhatsApp CTA
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.brand_name}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        brand_name: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                {/* Brand Logo Image Uploader right next to Brand Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Brand Logo Image
                  </label>
                  <div className="flex items-center gap-2.5">
                    {settingsForm.logo_url && (
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D8] bg-white">
                        <Image
                          src={settingsForm.logo_url}
                          alt="Brand logo"
                          fill
                          className="object-contain p-0.5"
                        />
                      </div>
                    )}
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-3.5 py-2.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white">
                      {uploadingLogo ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <ImagePlus className="h-4 w-4" />
                          Upload Logo
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                    </label>
                    {settingsForm.logo_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsForm((p) => ({ ...p, logo_url: "" }))
                        }
                        className="cursor-pointer rounded-xl border border-[#D9D4CC] px-3 py-2.5 text-xs font-medium text-[#52606D] hover:bg-[#F5F1EB]"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingsForm.contact_email}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        contact_email: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.contact_phone}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        contact_phone: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Direct WhatsApp Chat Number
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.whatsapp_number}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        whatsapp_number: e.target.value,
                      }))
                    }
                    placeholder="918586950386"
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                  <p className="text-[11px] text-[#52606D]">
                    Used for the floating 1-on-1 WhatsApp chat button — enter
                    with country code, e.g., 918586950386
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Instagram URL (optional)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.instagram_url}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        instagram_url: e.target.value,
                      }))
                    }
                    placeholder="Leave blank to hide in footer"
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    YouTube URL (optional)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.youtube_url}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        youtube_url: e.target.value,
                      }))
                    }
                    placeholder="Leave blank to hide in footer"
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-[#1F2933]">
                    Facebook URL (optional)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.facebook_url}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        facebook_url: e.target.value,
                      }))
                    }
                    placeholder="Leave blank to hide in footer"
                    className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                {/* WhatsApp Automated Messages */}
                <div className="sm:col-span-2 space-y-4 border-t border-[#E5E0D8] pt-5">
                  <div>
                    <h3 className="text-sm font-bold text-[#1F2933]">
                      WhatsApp Automated Messages
                    </h3>
                    <p className="text-xs text-[#52606D]">
                      Customize pre-filled messages opened when visitors tap
                      WhatsApp buttons across the site.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Default Floating WhatsApp Message
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.whatsapp_default_message}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          whatsapp_default_message: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Service Enquiry Message
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.whatsapp_service_message}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          whatsapp_service_message: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                    <p className="text-[11px] text-[#52606D]">
                      Optional placeholders: {"{service}"} and {"{price}"}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Workshop Enquiry Message
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.whatsapp_workshop_message}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          whatsapp_workshop_message: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                    <p className="text-[11px] text-[#52606D]">
                      Optional placeholders: {"{workshop}"} and {"{price}"}
                    </p>
                  </div>
                </div>

                {/* Global Show Service Prices Toggle */}
                <div className="sm:col-span-2 flex items-center justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-[#F5F1EB] p-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#1F2933]">
                      Show Service Prices on Website
                    </p>
                    <p className="text-xs text-[#52606D]">
                      When OFF (default), service price labels are hidden on /
                      and /services/[id]. Workshop fees on /workshops always
                      remain visible.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(settingsForm.show_service_prices)}
                    aria-label="Show Service Prices on Website"
                    onClick={() =>
                      setSettingsForm((p) => ({
                        ...p,
                        show_service_prices: !p.show_service_prices,
                      }))
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                      settingsForm.show_service_prices
                        ? "bg-[#1B4332]"
                        : "bg-[#D9D4CC]"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                        settingsForm.show_service_prices
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Homepage Highlight Stats Editor */}
                <div className="sm:col-span-2 space-y-3 border-t border-[#E5E0D8] pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#1F2933]">
                        Homepage Highlight Stats
                      </h3>
                      <p className="text-xs text-[#52606D]">
                        Edit the metric cards shown in the Supported
                        Marketplaces strip on /
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_stats: [
                            ...(Array.isArray(p.hero_stats)
                              ? p.hero_stats
                              : []),
                            { value: "", label: "" },
                          ],
                        }))
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1B4332] px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Stat
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {(Array.isArray(settingsForm.hero_stats)
                      ? settingsForm.hero_stats
                      : []
                    ).map((stat, idx) => (
                      <div
                        key={idx}
                        className="grid gap-3 rounded-2xl border border-[#E5E0D8] bg-[#FAF8F5] p-3.5 sm:grid-cols-[1fr_1.4fr_auto]"
                      >
                        <input
                          type="text"
                          placeholder="Value (e.g. 6+)"
                          value={stat.value}
                          onChange={(e) =>
                            setSettingsForm((p) => ({
                              ...p,
                              hero_stats: (p.hero_stats ?? []).map((item, i) =>
                                i === idx
                                  ? { ...item, value: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-xl border border-[#D9D4CC] bg-white px-3 py-2 text-xs text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Label (e.g. Marketplaces)"
                          value={stat.label}
                          onChange={(e) =>
                            setSettingsForm((p) => ({
                              ...p,
                              hero_stats: (p.hero_stats ?? []).map((item, i) =>
                                i === idx
                                  ? { ...item, label: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-xl border border-[#D9D4CC] bg-white px-3 py-2 text-xs text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsForm((p) => ({
                              ...p,
                              hero_stats: (p.hero_stats ?? []).filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          aria-label="Remove stat"
                          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#E5E0D8] bg-white px-3 py-2 text-xs text-red-600 transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#E5E0D8] pt-4">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:opacity-60"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Settings...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Site Settings
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB: HOME PAGE CONTENT */}
          {activeTab === "home" && (
            <form
              onSubmit={handleSaveSettings}
              className="mx-auto max-w-4xl space-y-8 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E0D8] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#1F2933]">
                    Home Page Content &amp; Images
                  </h2>
                  <p className="mt-1 text-xs text-[#52606D]">
                    Edit your hero text, button labels, hero photo, and section
                    headings shown on the Home page.
                  </p>
                </div>
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-pointer rounded-full bg-[#F5F1EB] px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:underline"
                >
                  Preview Home Page
                </a>
              </div>

              {/* 1. Hero Banner Content */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#1F2933]">
                  Hero Banner
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Main Hero Heading Text
                    </label>
                    <input
                      type="text"
                      value={settingsForm.hero_title}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_title: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Main Hero Heading Size — Desktop (px)
                    </label>
                    <input
                      type="number"
                      min={16}
                      max={120}
                      value={settingsForm.hero_title_size_desktop}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_title_size_desktop: Number(e.target.value) || 56,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Main Hero Heading Size — Mobile (px)
                    </label>
                    <input
                      type="number"
                      min={14}
                      max={80}
                      value={settingsForm.hero_title_size_mobile}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_title_size_mobile: Number(e.target.value) || 34,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Hero Subheading
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.hero_subtitle}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_subtitle: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Primary Button Text
                    </label>
                    <input
                      type="text"
                      value={settingsForm.hero_primary_cta_text}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_primary_cta_text: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Secondary Button Text
                    </label>
                    <input
                      type="text"
                      value={settingsForm.hero_secondary_cta_text}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_secondary_cta_text: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Tertiary Button Text
                    </label>
                    <input
                      type="text"
                      value={settingsForm.hero_tertiary_cta_text}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          hero_tertiary_cta_text: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Hero Image (Upload or Paste URL)
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      {settingsForm.hero_image_url && (
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D8] bg-[#F5F1EB]">
                          <Image
                            src={settingsForm.hero_image_url}
                            alt="Hero preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-3.5 py-2.5 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-white">
                        {uploadingHeroImage ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <ImagePlus className="h-4 w-4" />
                            Upload Hero Image
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleHeroImageUpload}
                          disabled={uploadingHeroImage}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={settingsForm.hero_image_url}
                        onChange={(e) =>
                          setSettingsForm((p) => ({
                            ...p,
                            hero_image_url: e.target.value,
                          }))
                        }
                        placeholder="https://..."
                        className="min-w-[220px] flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Section Headings & Optional Banners */}
              <div className="space-y-4 border-t border-[#E5E0D8] pt-6">
                <div>
                  <h3 className="text-sm font-bold text-[#1F2933]">
                    Section Headings &amp; Optional Banners
                  </h3>
                  <p className="text-xs text-[#52606D]">
                    Customize section titles, subtitles, and optional section
                    banner images on the Home screen.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Services Section Heading
                    </label>
                    <input
                      type="text"
                      value={settingsForm.home_sections_content.services_title}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            services_title: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Services Section Subheading
                    </label>
                    <input
                      type="text"
                      value={
                        settingsForm.home_sections_content.services_subtitle
                      }
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            services_subtitle: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Optional Services Banner Image URL
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-3 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white">
                        {uploadingBannerKey === "services_banner_image_url" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleSectionBannerUpload(
                              "services_banner_image_url",
                              e
                            )
                          }
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={
                          settingsForm.home_sections_content
                            .services_banner_image_url
                        }
                        onChange={(e) =>
                          setSettingsForm((p) => ({
                            ...p,
                            home_sections_content: {
                              ...p.home_sections_content,
                              services_banner_image_url: e.target.value,
                            },
                          }))
                        }
                        placeholder="Optional image URL"
                        className="min-w-[200px] flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Results Section Heading
                    </label>
                    <input
                      type="text"
                      value={settingsForm.home_sections_content.results_title}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            results_title: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Results Section Subheading
                    </label>
                    <input
                      type="text"
                      value={
                        settingsForm.home_sections_content.results_subtitle
                      }
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            results_subtitle: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Optional Results Banner Image URL
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-3 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white">
                        {uploadingBannerKey === "results_banner_image_url" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleSectionBannerUpload(
                              "results_banner_image_url",
                              e
                            )
                          }
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={
                          settingsForm.home_sections_content
                            .results_banner_image_url
                        }
                        onChange={(e) =>
                          setSettingsForm((p) => ({
                            ...p,
                            home_sections_content: {
                              ...p.home_sections_content,
                              results_banner_image_url: e.target.value,
                            },
                          }))
                        }
                        placeholder="Optional image URL"
                        className="min-w-[200px] flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Featured Workshops Heading
                    </label>
                    <input
                      type="text"
                      value={settingsForm.home_sections_content.workshops_title}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            workshops_title: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Customer Reviews Heading
                    </label>
                    <input
                      type="text"
                      value={settingsForm.home_sections_content.reviews_title}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            reviews_title: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      Optional Workshops Banner Image URL
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1B4332] bg-[#F5F1EB] px-3 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white">
                        {uploadingBannerKey === "workshops_banner_image_url" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleSectionBannerUpload(
                              "workshops_banner_image_url",
                              e
                            )
                          }
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={
                          settingsForm.home_sections_content
                            .workshops_banner_image_url
                        }
                        onChange={(e) =>
                          setSettingsForm((p) => ({
                            ...p,
                            home_sections_content: {
                              ...p.home_sections_content,
                              workshops_banner_image_url: e.target.value,
                            },
                          }))
                        }
                        placeholder="Optional image URL"
                        className="min-w-[200px] flex-1 rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-[#1F2933]">
                      FAQ Section Heading
                    </label>
                    <input
                      type="text"
                      value={settingsForm.home_sections_content.faqs_title}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          home_sections_content: {
                            ...p.home_sections_content,
                            faqs_title: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D9D4CC] px-3.5 py-2 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#E5E0D8] pt-4">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:opacity-60"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Home Page...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Home Page
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 8: PAGES & LEGAL */}
          {activeTab === "legal" && (
            <form
              onSubmit={handleSaveSettings}
              className="space-y-6 rounded-2xl border border-[#E5E0D8] bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E0D8] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#1F2933]">
                    Pages &amp; Legal Compliance
                  </h2>
                  <p className="mt-1 text-xs text-[#52606D]">
                    Manage the public About Us, Contact operational address,
                    Privacy Policy, Terms &amp; Conditions, and Refund Policy
                    pages. Blank lines create clean paragraphs.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1EB] px-3 py-1 text-xs font-semibold text-[#1B4332]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Live on Footer &amp; Public Routes
                </span>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="legal-operational-address"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#52606D]"
                    >
                      Operational Address (Contact Page &amp; KYC)
                    </label>
                    <a
                      href="/contact"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer text-xs font-semibold text-[#1B4332] hover:underline"
                    >
                      Preview /contact
                    </a>
                  </div>
                  <textarea
                    id="legal-operational-address"
                    rows={3}
                    value={settingsForm.operational_address}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        operational_address: e.target.value,
                      }))
                    }
                    placeholder="Registered / operational office address displayed on Contact Us"
                    className="w-full rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="legal-about-us"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#52606D]"
                    >
                      About Us Content
                    </label>
                    <a
                      href="/about"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer text-xs font-semibold text-[#1B4332] hover:underline"
                    >
                      Preview /about
                    </a>
                  </div>
                  <textarea
                    id="legal-about-us"
                    rows={6}
                    value={settingsForm.about_us_content}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        about_us_content: e.target.value,
                      }))
                    }
                    placeholder="Describe your company mission, seller services, and workshop experience..."
                    className="w-full rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-3 text-sm leading-relaxed text-[#1F2933] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="legal-privacy-policy"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#52606D]"
                    >
                      Privacy Policy Content
                    </label>
                    <a
                      href="/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer text-xs font-semibold text-[#1B4332] hover:underline"
                    >
                      Preview /privacy-policy
                    </a>
                  </div>
                  <textarea
                    id="legal-privacy-policy"
                    rows={8}
                    value={settingsForm.privacy_policy_content}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        privacy_policy_content: e.target.value,
                      }))
                    }
                    placeholder="Detail what user data is collected, how payments are processed via Razorpay, and contact information..."
                    className="w-full rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-3 text-sm leading-relaxed text-[#1F2933] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="legal-terms"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#52606D]"
                    >
                      Terms &amp; Conditions Content
                    </label>
                    <a
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer text-xs font-semibold text-[#1B4332] hover:underline"
                    >
                      Preview /terms
                    </a>
                  </div>
                  <textarea
                    id="legal-terms"
                    rows={8}
                    value={settingsForm.terms_content}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        terms_content: e.target.value,
                      }))
                    }
                    placeholder="Outline service scope, workshop access terms, payments, intellectual property, and governing law..."
                    className="w-full rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-3 text-sm leading-relaxed text-[#1F2933] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="legal-refund-policy"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#52606D]"
                    >
                      Refund &amp; Cancellation Policy Content
                    </label>
                    <a
                      href="/refund-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer text-xs font-semibold text-[#1B4332] hover:underline"
                    >
                      Preview /refund-policy
                    </a>
                  </div>
                  <textarea
                    id="legal-refund-policy"
                    rows={8}
                    value={settingsForm.refund_policy_content}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        refund_policy_content: e.target.value,
                      }))
                    }
                    placeholder="Specify cancellation timelines, refund eligibility for workshops and services, and processing timeline..."
                    className="w-full rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-3 text-sm leading-relaxed text-[#1F2933] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-[#E5E0D8] pt-4">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] disabled:opacity-60"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Pages &amp; Legal...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Pages &amp; Legal
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
