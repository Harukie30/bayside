import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { AuthPanel } from "@/components/auth-panel";
import { ResetPasswordForm } from "@/components/forms/reset-password-form";

export const instant = false;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const resetToken = token?.trim() ?? "";

  return (
    <AuthPanel>
      <AuthCard
        eyebrow="Account help"
        title="Choose a new password"
        description="This link works once and expires in one hour."
        footer={
          <p className="mt-5 text-center text-sm text-sky-900/65">
            Need a new link?{" "}
            <Link
              href="/forgot-password"
              transitionTypes={["nav-back"]}
              className="font-medium text-sky-950 underline-offset-4 hover:underline"
            >
              Request another reset
            </Link>
          </p>
        }
      >
        {resetToken ? (
          <ResetPasswordForm token={resetToken} />
        ) : (
          <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200/80">
            This reset link is incomplete. Open the link from your email, or
            request a new one.
          </p>
        )}
      </AuthCard>
    </AuthPanel>
  );
}
