import { prisma } from "@/lib/prisma";

export type ContactInfo = {
  adminName: string;
  facebookUrl: string | null;
  messengerUrl: string | null;
  phone: string | null;
  note: string | null;
};

const DEFAULT_CONTACT: ContactInfo = {
  adminName: "Bayside Admin",
  facebookUrl: null,
  messengerUrl: null,
  phone: "0960237424",
  note: "Message us for payments, room concerns, or move-out schedules.",
};

function normalizeOptionalUrl(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

export function toFacebookHref(value: string | null | undefined) {
  const trimmed = normalizeOptionalUrl(value);
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://facebook.com/${trimmed.replace(/^@/, "")}`;
}

export function toMessengerHref(value: string | null | undefined) {
  const trimmed = normalizeOptionalUrl(value);
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://m.me/${trimmed.replace(/^@/, "")}`;
}

export function toPhoneHref(value: string | null | undefined) {
  const digits = (value ?? "").replace(/[^\d+]/g, "");
  return digits.length > 0 ? `tel:${digits}` : null;
}

export async function getContactSettings(): Promise<ContactInfo> {
  try {
    const settings = await prisma.contactSettings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      return DEFAULT_CONTACT;
    }

    return {
      adminName: settings.adminName,
      facebookUrl: settings.facebookUrl,
      messengerUrl: settings.messengerUrl,
      phone: settings.phone,
      note: settings.note,
    };
  } catch (error) {
    // Keep auth/logout pages usable when Prisma Postgres is briefly unreachable.
    if (process.env.NODE_ENV === "development") {
      console.warn("getContactSettings fell back to defaults:", error);
    }
    return DEFAULT_CONTACT;
  }
}

/** Ensure the singleton row exists before admin edits. */
export async function ensureContactSettings() {
  return prisma.contactSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      adminName: DEFAULT_CONTACT.adminName,
      note: DEFAULT_CONTACT.note,
    },
  });
}
