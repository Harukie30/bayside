import { PrismaClient, ChargeStatus, ChargeType, Role, TenantStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.payment.deleteMany();
  await prisma.charge.deleteMany();
  await prisma.tenant.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
  await prisma.contactSettings.deleteMany();

  const passwordHash = await hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@baysidebh.local",
      passwordHash,
      name: "Bayside Admin",
      role: Role.ADMIN,
    },
  });

  const roomA = await prisma.room.create({
    data: { name: "Room A", capacity: 2, monthlyRent: 3500 },
  });
  const roomB = await prisma.room.create({
    data: { name: "Room B", capacity: 3, monthlyRent: 3000 },
  });
  const roomC = await prisma.room.create({
    data: { name: "Room C", capacity: 2, monthlyRent: 4000 },
  });

  const tenantUser1 = await prisma.user.create({
    data: {
      email: "juan@baysidebh.local",
      passwordHash,
      name: "Juan Dela Cruz",
      role: Role.TENANT,
    },
  });
  const tenantUser2 = await prisma.user.create({
    data: {
      email: "maria@baysidebh.local",
      passwordHash,
      name: "Maria Santos",
      role: Role.TENANT,
    },
  });
  const tenantUser3 = await prisma.user.create({
    data: {
      email: "pedro@baysidebh.local",
      passwordHash,
      name: "Pedro Reyes",
      role: Role.TENANT,
    },
  });

  const juan = await prisma.tenant.create({
    data: {
      fullName: "Juan Dela Cruz",
      contact: "09171234567",
      messenger: "juan.delacruz",
      facebook: "juan.delacruz",
      moveInDate: new Date("2025-11-01"),
      status: TenantStatus.ACTIVE,
      roomId: roomA.id,
      userId: tenantUser1.id,
    },
  });

  const maria = await prisma.tenant.create({
    data: {
      fullName: "Maria Santos",
      contact: "09181234567",
      messenger: "maria.santos",
      facebook: "maria.santos",
      moveInDate: new Date("2025-12-01"),
      status: TenantStatus.ACTIVE,
      roomId: roomA.id,
      userId: tenantUser2.id,
    },
  });

  const pedro = await prisma.tenant.create({
    data: {
      fullName: "Pedro Reyes",
      contact: "09191234567",
      messenger: "pedro.reyes",
      facebook: "pedro.reyes",
      moveInDate: new Date("2026-01-05"),
      status: TenantStatus.ACTIVE,
      roomId: roomB.id,
      userId: tenantUser3.id,
    },
  });

  const overdue = await prisma.charge.create({
    data: {
      tenantId: juan.id,
      type: ChargeType.RENT,
      amount: 3500,
      description: "Rent - November 2025",
      dueDate: new Date("2025-11-05"),
      status: ChargeStatus.UNPAID,
    },
  });

  await prisma.charge.create({
    data: {
      tenantId: juan.id,
      type: ChargeType.ADDITIONAL,
      amount: 450,
      description: "Electricity share - November",
      dueDate: new Date("2025-11-15"),
      status: ChargeStatus.UNPAID,
    },
  });

  const mariaRent = await prisma.charge.create({
    data: {
      tenantId: maria.id,
      type: ChargeType.RENT,
      amount: 3500,
      description: "Rent - December 2025",
      dueDate: new Date("2025-12-05"),
      status: ChargeStatus.PAID,
    },
  });

  await prisma.payment.create({
    data: {
      chargeId: mariaRent.id,
      amount: 3500,
      method: "GCash",
      note: "Paid in full",
      paidAt: new Date("2025-12-04"),
    },
  });

  await prisma.charge.create({
    data: {
      tenantId: pedro.id,
      type: ChargeType.RENT,
      amount: 3000,
      description: "Rent - March 2026",
      dueDate: new Date("2026-03-05"),
      status: ChargeStatus.UNPAID,
    },
  });

  await prisma.charge.create({
    data: {
      tenantId: pedro.id,
      type: ChargeType.ADDITIONAL,
      amount: 200,
      description: "Water share - February",
      dueDate: new Date("2026-02-20"),
      status: ChargeStatus.PARTIAL,
      payments: {
        create: {
          amount: 100,
          method: "Cash",
          note: "Partial payment",
          paidAt: new Date("2026-02-18"),
        },
      },
    },
  });

  await prisma.contactSettings.create({
    data: {
      id: "default",
      adminName: "Bayside Admin",
      facebookUrl: "https://facebook.com/baysidebh",
      messengerUrl: "https://m.me/baysidebh",
      phone: "09171234567",
      note: "Message us for payments, room concerns, or move-out schedules.",
    },
  });

  console.log("Seeded Bayside Boarding House demo data");
  console.log(`Admin: ${admin.email} / password123`);
  console.log("Tenants: juan@, maria@, pedro@baysidebh.local / password123");
  console.log(`Sample overdue charge: ${overdue.id}`);
  console.log(`Rooms: ${roomA.name}, ${roomB.name}, ${roomC.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
