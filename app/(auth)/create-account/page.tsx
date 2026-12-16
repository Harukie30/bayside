import {
  AddToHomeTip,
  InstallAppButton,
} from "@/components/add-to-home-tip";
import { AuthCard } from "@/components/auth-card";
import { AuthPanel } from "@/components/auth-panel";
import { RegisterForm } from "@/components/forms/register-form";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function CreateAccountPage() {
  const rooms = await prisma.room.findMany({
    include: {
      tenants: {
        where: { status: "ACTIVE" },
        select: { id: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const availableRooms = rooms
    .filter((room) => room.tenants.length < room.capacity)
    .map((room) => ({
      id: room.id,
      name: room.name,
      capacity: room.capacity,
      occupied: room.tenants.length,
      monthlyRent: room.monthlyRent,
    }));

  return (
    <AuthPanel>
      <AuthCard
        eyebrow="Create account"
        title="Set up your stay"
        description="Choose an open room and share how admin can reach you."
        footer={
          <div className="mt-5 space-y-4">
            <div className="flex justify-center">
              <InstallAppButton label="Download app icon" />
            </div>
            <AddToHomeTip />
          </div>
        }
      >
        <RegisterForm rooms={availableRooms} />
      </AuthCard>
    </AuthPanel>
  );
}
