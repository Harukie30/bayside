import { PageLoadingScreen } from "@/components/brand-loading";

export default function AuthLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <PageLoadingScreen message="Loading Abella" />
    </div>
  );
}
