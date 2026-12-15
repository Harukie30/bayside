import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { AuthPanel } from "@/components/auth-panel";
import { LoginForm } from "@/components/forms/login-form";

export const instant = false;

export default function LoginPage() {
  return (
    <AuthPanel>
      <AuthCard
        eyebrow="Sign in"
        title="Enter your account"
        description="Use your admin or tenant email to continue."
        footer={
          <>
            <p className="mt-5 text-center text-sm text-sky-900/65">
              New tenant?{" "}
              <Link
                href="/create-account"
                transitionTypes={["nav-forward"]}
                className="font-medium text-sky-950 underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>

            <div className="mt-6 rounded-3xl bg-sky-950/[0.04] px-4 py-3 text-xs leading-relaxed text-sky-950/70 ring-1 ring-sky-200/70">
              <p className="mb-1 font-medium text-sky-950/90">Demo access</p>
              <p>Admin: admin@baysidebh.local</p>
              <p>Tenant: juan@baysidebh.local</p>
              <p>Password: password123</p>
            </div>
          </>
        }
      >
        <LoginForm />
      </AuthCard>
    </AuthPanel>
  );
}
