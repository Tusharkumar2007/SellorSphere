"use client";

import { Course } from "@/types/database";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

interface WorkshopEnrollModalProps {
  course: Course | null;
  userId: string | null;
  onClose: () => void;
  onEnrolled: (courseId: string) => void;
}

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN").format(amount);
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function WorkshopEnrollModal({
  course,
  userId,
  onClose,
  onEnrolled,
}: WorkshopEnrollModalProps) {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [enrollSuccess, setEnrollSuccess] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string>("/workshops");
  const verifyingRef = useRef(false);

  if (!course) return null;

  const razorpayConfigured = Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);

  const handleRazorpayCheckout = async () => {
    if (!userId) {
      router.push("/auth?next=/workshops");
      return;
    }

    setProcessing(true);
    setEnrollError(null);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setEnrollError(
          "Unable to load Razorpay Checkout. Please check your internet connection and retry."
        );
        setProcessing(false);
        return;
      }

      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });

      const orderData = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        courseTitle?: string;
        keyId?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderData.orderId || !orderData.keyId) {
        setEnrollError(orderData.error || "Unable to initiate payment order.");
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Kivanto",
        description: orderData.courseTitle || course.title,
        order_id: orderData.orderId,
        theme: { color: "#1B4332" },
        modal: {
          ondismiss: () => {
            if (!verifyingRef.current) {
              setProcessing(false);
            }
          },
        },
        handler: async (response: RazorpaySuccessResponse) => {
          verifyingRef.current = true;
          setVerifyingPayment(true);
          setEnrollError(null);

          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                courseId: course.id,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              success?: boolean;
              redirectUrl?: string;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.success) {
              setEnrollError(
                verifyData.error || "Payment verification failed."
              );
              verifyingRef.current = false;
              setVerifyingPayment(false);
              setProcessing(false);
              return;
            }

            const targetRedirectUrl =
              (typeof verifyData.redirectUrl === "string" &&
                verifyData.redirectUrl.trim()) ||
              "/workshops";

            onEnrolled(course.id);
            setRedirectUrl(targetRedirectUrl);
            setEnrollSuccess(true);
            verifyingRef.current = false;
            setVerifyingPayment(false);
            setProcessing(false);
            router.refresh();

            window.location.assign(targetRedirectUrl);
          } catch (verifyErr) {
            setEnrollError(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Unable to verify payment."
            );
            verifyingRef.current = false;
            setVerifyingPayment(false);
            setProcessing(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setEnrollError(
          resp.error?.description || "Payment failed. Please try again."
        );
        setProcessing(false);
      });

      rzp.open();
    } catch (err) {
      setEnrollError(
        err instanceof Error ? err.message : "Unable to start checkout."
      );
      setProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2933]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#F5F1EB] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1B4332]">
              {course.type}
            </span>
            <h3
              id="enroll-modal-title"
              className="mt-2.5 text-lg font-bold text-[#1F2933]"
            >
              {course.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#52606D] transition-colors hover:bg-[#F5F1EB] hover:text-[#1F2933]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {verifyingPayment ? (
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F5F1EB] p-5 text-sm text-[#1F2933]">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#1B4332]" />
            <div>
              <p className="font-semibold">
                Verifying payment &amp; unlocking workshop...
              </p>
              <p className="mt-1 text-xs text-[#52606D]">
                Please wait a moment while we confirm your enrollment.
              </p>
            </div>
          </div>
        ) : enrollSuccess ? (
          <div className="mt-5 space-y-3">
            <div className="flex items-start gap-3 rounded-xl bg-[#F5F1EB] p-4 text-sm text-[#1F2933]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
              <div>
                <p className="font-semibold">
                  {redirectUrl !== "/workshops"
                    ? "Payment Successful! Redirecting to your WhatsApp Group..."
                    : "Payment Successful! Redirecting to Workshops..."}
                </p>
                <p className="mt-1 text-xs text-[#52606D]">
                  {redirectUrl !== "/workshops"
                    ? "If your browser blocked the automatic redirect, tap below to join immediately."
                    : "Your payment is confirmed."}
                </p>
              </div>
            </div>
            {redirectUrl !== "/workshops" && (
              <a
                href={redirectUrl}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143326]"
              >
                Join WhatsApp Group Now
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
            <Link
              href="/workshops"
              onClick={onClose}
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                redirectUrl !== "/workshops"
                  ? "border border-[#D9D4CC] bg-white text-[#1F2933] hover:bg-[#F5F1EB]"
                  : "bg-[#1B4332] text-white hover:bg-[#143326]"
              }`}
            >
              Back to Workshops
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <p className="text-xs leading-relaxed text-[#52606D]">
              {course.description}
            </p>

            <div className="flex items-center justify-between rounded-xl bg-[#F5F1EB] px-4 py-3">
              <span className="text-xs font-medium text-[#52606D]">
                Total Payable
              </span>
              <span className="inline-flex items-center text-lg font-bold text-[#1F2933]">
                <IndianRupee className="h-4 w-4 text-[#1B4332]" />
                {formatINR(course.price)}
              </span>
            </div>

            {!razorpayConfigured && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E5E0D8] bg-[#F5F1EB] px-3.5 py-3 text-xs text-[#1F2933]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <div>
                  <p className="font-semibold">Razorpay Test Keys Required</p>
                  <p className="mt-0.5 text-[#52606D]">
                    Add{" "}
                    <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
                      NEXT_PUBLIC_RAZORPAY_KEY_ID
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
                      RAZORPAY_KEY_SECRET
                    </code>{" "}
                    to <code className="font-mono text-[11px]">.env.local</code>{" "}
                    to enable online Razorpay checkout.
                  </p>
                </div>
              </div>
            )}

            {enrollError && (
              <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {enrollError}
              </div>
            )}

            {razorpayConfigured && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleRazorpayCheckout}
                  disabled={processing}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Opening Razorpay Checkout...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Pay ₹{formatINR(course.price)} with Razorpay
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#52606D]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
              <span>Secured by Razorpay 256-bit Encryption</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
