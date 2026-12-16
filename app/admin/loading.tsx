import { PageLoadingScreen } from "@/components/brand-loading";
import { SiteFooter } from "@/components/site-footer";

export default function AdminLoading() {
  return (
    <PageLoadingScreen
      message="Loading admin"
      footer={<SiteFooter variant="admin" />}
    />
  );
}
