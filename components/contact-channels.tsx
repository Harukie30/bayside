import { HugeiconsIcon } from "@hugeicons/react";
import {
  Call02Icon,
  Facebook02Icon,
  MessengerIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  type ContactInfo,
  toFacebookHref,
  toMessengerHref,
  toPhoneHref,
} from "@/lib/contact";

export function ContactChannels({
  settings,
  compact = false,
}: {
  settings: ContactInfo;
  compact?: boolean;
}) {
  const messengerHref = toMessengerHref(settings.messengerUrl);
  const facebookHref = toFacebookHref(settings.facebookUrl);
  const phoneHref = toPhoneHref(settings.phone);
  const hasAnyChannel = Boolean(messengerHref || facebookHref || phoneHref);

  if (!hasAnyChannel) {
    return (
      <p className="rounded-3xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
        Contact details are not set yet. Ask the admin to add Messenger or
        Facebook links.
      </p>
    );
  }

  return (
    <div className={compact ? "flex flex-col gap-2" : "flex flex-col gap-3"}>
      {messengerHref ? (
        <Button
          render={<a href={messengerHref} target="_blank" rel="noreferrer" />}
          size={compact ? "default" : "lg"}
          className={compact ? "justify-start gap-2" : "h-11 justify-start gap-3"}
        >
          <HugeiconsIcon icon={MessengerIcon} strokeWidth={2} />
          Message on Messenger
        </Button>
      ) : null}

      {facebookHref ? (
        <Button
          render={<a href={facebookHref} target="_blank" rel="noreferrer" />}
          variant="outline"
          size={compact ? "default" : "lg"}
          className={compact ? "justify-start gap-2" : "h-11 justify-start gap-3"}
        >
          <HugeiconsIcon icon={Facebook02Icon} strokeWidth={2} />
          Open Facebook page
        </Button>
      ) : null}

      {phoneHref ? (
        <Button
          render={<a href={phoneHref} />}
          variant="outline"
          size={compact ? "default" : "lg"}
          className={compact ? "justify-start gap-2" : "h-11 justify-start gap-3"}
        >
          <HugeiconsIcon icon={Call02Icon} strokeWidth={2} />
          Call {settings.phone}
        </Button>
      ) : null}
    </div>
  );
}
