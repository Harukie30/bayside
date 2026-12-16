import { PageLoadingScreen } from "@/components/brand-loading";
import { SiteFooter } from "@/components/site-footer";

export default function AuthLoading() {
  return (
    <PageLoadingScreen
      message="Loading Abella"
      footer={<SiteFooter variant="auth" />}
    />
  );
}
