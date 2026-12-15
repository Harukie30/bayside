import { prisma } from "@/lib/prisma";

export type ContactInfo = {
  adminName: string;
  facebookUrl: string | null;
  messengerUrl: string | null;
  phone: string | null;
  note: string | null;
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
  const settings = await prisma.contactSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      adminName: "Bayside Admin",
      note: "Message us for payments, room concerns, or move-out schedules.",
    },
  });

  return {
    adminName: settings.adminName,
    facebookUrl: settings.facebookUrl,
    messengerUrl: settings.messengerUrl,
    phone: settings.phone,
    note: settings.note,
  };
}
