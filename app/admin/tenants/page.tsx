import { TenantsClient } from "./tenants-client";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AdminTenantsPage() {
  const [tenants, rooms] = await Promise.all([
    prisma.tenant.findMany({
      include: {
        room: true,
        user: { select: { email: true, imageUrl: true } },
      },
      orderBy: [{ createdAt: "desc" }, { status: "asc" }, { fullName: "asc" }],
    }),
    prisma.room.findMany({
      include: {
        tenants: { where: { status: "ACTIVE" }, select: { id: true } },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <TenantsClient
      tenants={tenants.map((tenant) => ({
        id: tenant.id,
        fullName: tenant.fullName,
        contact: tenant.contact,
        messenger: tenant.messenger,
        facebook: tenant.facebook,
        status: tenant.status,
        moveInDate: tenant.moveInDate.toISOString(),
        createdAt: tenant.createdAt.toISOString(),
        roomId: tenant.roomId,
        roomName: tenant.room.name,
        email: tenant.user?.email ?? null,
        imageUrl: tenant.user?.imageUrl ?? null,
      }))}
      rooms={rooms.map((room) => ({
        id: room.id,
        name: room.name,
        capacity: room.capacity,
        occupied: room.tenants.length,
      }))}
    />
  );
}
