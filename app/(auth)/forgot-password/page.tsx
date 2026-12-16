import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { AuthPanel } from "@/components/auth-panel";
import { ContactChannels } from "@/components/contact-channels";
import { getContactSettings } from "@/lib/contact";

export const instant = false;

export default async function ForgotPasswordPage() {
  const settings = await getContactSettings();

  return (
    <AuthPanel>
      <AuthCard
        eyebrow="Account help"
        title="Forgot your password?"
        description={`Message ${settings.adminName}. They can reset your login to the default password.`}
        footer={
          <p className="mt-5 text-center text-sm text-sky-900/65">
            Remembered it?{" "}
            <Link
              href="/login"
              transitionTypes={["nav-back"]}
              className="font-medium text-sky-950 underline-offset-4 hover:underline"
            >
              Back to sign in
            </Link>
          </p>
        }
      >
        <div className="space-y-4">
          <p className="rounded-2xl bg-sky-950/[0.03] px-4 py-3 text-sm leading-relaxed text-sky-950/70 ring-1 ring-sky-200/60">
            For safety, only the house admin can reset passwords. Contact them
            with the email on your account. After they reset it, sign in with
            the default password and change it in your profile.
          </p>
          {settings.note ? (
            <p className="text-sm text-sky-900/65">{settings.note}</p>
          ) : null}
          <div className="rounded-2xl border border-sky-200/70 bg-white/80 p-4">
            <ContactChannels settings={settings} />
          </div>
        </div>
      </AuthCard>
    </AuthPanel>
  );
}
