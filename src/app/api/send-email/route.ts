import { requireAdminAccess } from "@/lib/admin-auth";
import { isSmtpConfigured, sendCustomerEmail } from "@/lib/mailer";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    if (!isSmtpConfigured()) {
      return NextResponse.json(
        {
          error:
            "SMTP is not configured. Add SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS to environment variables.",
        },
        { status: 503 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required to send email." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      to?: string;
      subject?: string;
      html?: string;
      text?: string;
      replyTo?: string;
    };

    const recipient = String(body.to ?? "").trim();
    const subject = String(body.subject ?? "").trim();
    const html = typeof body.html === "string" ? body.html : undefined;
    const text = typeof body.text === "string" ? body.text : undefined;

    if (!recipient || !subject || (!html && !text)) {
      return NextResponse.json(
        { error: "Recipient email, subject, and message content are required." },
        { status: 400 }
      );
    }

    // Non-admin users may only send confirmation emails to their own signed-in email
    if (recipient.toLowerCase() !== (user.email ?? "").toLowerCase()) {
      const adminCheck = await requireAdminAccess();
      if (!adminCheck.ok) {
        return NextResponse.json(
          { error: "You can only send emails to your own verified address." },
          { status: 403 }
        );
      }
    }

    const info = await sendCustomerEmail({
      to: recipient,
      subject,
      html,
      text,
      replyTo: typeof body.replyTo === "string" ? body.replyTo.trim() : undefined,
    });

    return NextResponse.json({
      success: true,
      messageId: info.messageId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to send customer email.",
      },
      { status: 500 }
    );
  }
}
