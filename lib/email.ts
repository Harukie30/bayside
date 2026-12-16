import { Resend } from "resend";

function getAppUrl() {
  if (process.env.AUTH_URL) return process.env.AUTH_URL.replace(/\/$/, "");
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendPasswordResetEmail(input: {
  to: string;
  name?: string | null;
  token: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Email is not configured. Add RESEND_API_KEY in Vercel environment variables."
    );
  }

  const from =
    process.env.EMAIL_FROM?.trim() || "Abella Bayside <onboarding@resend.dev>";
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(input.token)}`;
  const greeting = input.name?.trim() ? `Hi ${input.name.trim()},` : "Hi,";

  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from,
    to: input.to,
    subject: "Reset your Abella Bayside password",
    text: [
      greeting,
      "",
      "We received a request to reset your Abella Bayside password.",
      "Open this link within 1 hour to choose a new password:",
      resetUrl,
      "",
      "If you did not ask for this, you can ignore this email.",
      "",
      "— Abella Bayside Boarding House",
    ].join("\n"),
    html: `
      <div style="font-family: Figtree, Arial, sans-serif; color: #0c2d4e; line-height: 1.5;">
        <p>${greeting}</p>
        <p>We received a request to reset your Abella Bayside password.</p>
        <p>
          <a href="${resetUrl}" style="display:inline-block;padding:12px 18px;border-radius:999px;background:#0b3b54;color:#f0f9ff;text-decoration:none;font-weight:600;">
            Choose a new password
          </a>
        </p>
        <p style="color:#335c77;font-size:14px;">This link expires in 1 hour. If you did not ask for this, ignore this email.</p>
        <p style="color:#335c77;font-size:12px;">Or paste this URL:<br/>${resetUrl}</p>
      </div>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message || "Failed to send reset email.");
  }
}
