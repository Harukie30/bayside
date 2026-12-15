"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const contactSchema = z.object({
  adminName: z.string().trim().min(2, "Admin name is required"),
  facebookUrl: optionalText,
  messengerUrl: optionalText,
  phone: optionalText,
  note: optionalText,
});

export async function updateContactSettingsAction(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();

  const parsed = contactSchema.safeParse({
    adminName: formData.get("adminName"),
    facebookUrl: formData.get("facebookUrl") || undefined,
    messengerUrl: formData.get("messengerUrl") || undefined,
    phone: formData.get("phone") || undefined,
    note: formData.get("note") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid contact details.",
    };
  }

  await prisma.contactSettings.upsert({
    where: { id: "default" },
    update: {
      adminName: parsed.data.adminName,
      facebookUrl: parsed.data.facebookUrl,
      messengerUrl: parsed.data.messengerUrl,
      phone: parsed.data.phone,
      note: parsed.data.note,
    },
    create: {
      id: "default",
      adminName: parsed.data.adminName,
      facebookUrl: parsed.data.facebookUrl,
      messengerUrl: parsed.data.messengerUrl,
      phone: parsed.data.phone,
      note: parsed.data.note,
    },
  });

  revalidatePath("/admin/contact");
  revalidatePath("/tenant/contact");
  revalidatePath("/tenant");
  revalidatePath("/create-account");
  return { success: true };
}
