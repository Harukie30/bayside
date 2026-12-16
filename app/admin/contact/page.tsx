import { ContactSettingsForm } from "@/components/forms/contact-settings-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ensureContactSettings } from "@/lib/contact";

export const instant = false;

export default async function AdminContactPage() {
  const settings = await ensureContactSettings();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-[#0c2d4e]">
          Contact
        </h2>
        <p className="text-muted-foreground">
          Set the Facebook and Messenger links tenants use to reach you.
        </p>
      </div>

      <Card className="max-w-xl bg-white/90">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">Admin contact channels</CardTitle>
          <CardDescription>
            Use full links or just usernames. Leave a field blank to hide that
            option.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ContactSettingsForm settings={settings} />
        </CardContent>
      </Card>
    </div>
  );
}
