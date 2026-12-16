import Link from "next/link";
import {
  AddToHomeTip,
  InstallAppButton,
} from "@/components/add-to-home-tip";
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
          <div className="mt-5 space-y-4">
            <p className="text-center text-sm text-sky-900/65">
              New tenant?{" "}
              <Link
                href="/create-account"
                transitionTypes={["nav-forward"]}
                className="font-medium text-sky-950 underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
            <div className="flex justify-center">
              <InstallAppButton label="Download app icon" />
            </div>
            <AddToHomeTip />
          </div>
        }
      >
        <LoginForm />
      </AuthCard>
    </AuthPanel>
  );
}
