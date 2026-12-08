import nodemailer from "nodemailer";

export interface CustomerEmailPayload {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

export async function sendCustomerEmail({
  to,
  subject,
  html,
  text,
  replyTo,
}: CustomerEmailPayload) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP configuration missing. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS."
    );
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user,
      pass,
    },
  });

  const plainText =
    text?.trim() ||
    (html ? html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "");

  return transporter.sendMail({
    from: `"Kivanto" <${user}>`,
    to,
    replyTo: replyTo || user,
    subject,
    text: plainText,
    html,
  });
}
