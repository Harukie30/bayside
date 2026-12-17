import { RoomsClient } from "./rooms-client";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AdminRoomsPage() {
  const rooms = await prisma.room.findMany({
    include: {
      tenants: {
        where: { status: "ACTIVE" },
        select: {
          id: true,
          fullName: true,
          contact: true,
          messenger: true,
          facebook: true,
          moveInDate: true,
          user: { select: { email: true, imageUrl: true } },
        },
        orderBy: { fullName: "asc" },
      },
      _count: { select: { tenants: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <RoomsClient
      rooms={rooms.map((room) => ({
        id: room.id,
        name: room.name,
        capacity: room.capacity,
        monthlyRent: room.monthlyRent,
        tenantCount: room._count.tenants,
        tenants: room.tenants.map((tenant) => ({
          id: tenant.id,
          fullName: tenant.fullName,
          contact: tenant.contact,
          messenger: tenant.messenger,
          facebook: tenant.facebook,
          moveInDate: tenant.moveInDate.toISOString(),
          email: tenant.user?.email ?? null,
          imageUrl: tenant.user?.imageUrl ?? null,
        })),
      }))}
    />
  );
}
