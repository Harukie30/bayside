import { PageLoadingScreen } from "@/components/brand-loading";
import { SiteFooter } from "@/components/site-footer";

export default function TenantLoading() {
  return (
    <PageLoadingScreen
      message="Loading your account"
      footer={<SiteFooter variant="tenant" />}
    />
  );
}
