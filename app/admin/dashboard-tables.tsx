"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ChargeStatus } from "@prisma/client";
import { TablePagination } from "@/components/table-pagination";
import {
  TableEmptyState,
  TableToolbar,
} from "@/components/table-toolbar";
import { ChargeStatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TABLE_PAGE_SIZE,
  TABLE_SCROLL_CONTAINER_CLASS,
  TABLE_STICKY_HEADER_CLASS,
} from "@/lib/table-pagination";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { formatPeso } from "@/lib/money";

type DashboardRoom = {
  id: string;
  name: string;
  capacity: number;
  monthlyRent: number;
  tenants: { id: string; fullName: string }[];
};

type DashboardCharge = {
  id: string;
  description: string;
  dueDate: string;
  amount: number;
  remaining: number;
  status: ChargeStatus;
  tenantName: string;
};

function RoomsDashboardTable({ rooms }: { rooms: DashboardRoom[] }) {
  const [search, setSearch] = useState("");
  const [occupancyFilter, setOccupancyFilter] = useState("all");
  const [pageSize, setPageSize] = useState(TABLE_PAGE_SIZE);

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rooms.filter((room) => {
      const occupied = room.tenants.length;
      if (occupancyFilter === "empty" && occupied > 0) return false;
      if (occupancyFilter === "open" && occupied >= room.capacity) return false;
      if (occupancyFilter === "full" && occupied < room.capacity) return false;

      if (!query) return true;

      const tenantNames = room.tenants
        .map((tenant) => tenant.fullName.toLowerCase())
        .join(" ");

      return room.name.toLowerCase().includes(query) || tenantNames.includes(query);
    });
  }, [rooms, search, occupancyFilter]);

  const {
    page,
    pageCount,
    pageItems,
    startIndex,
    endIndex,
    totalItems,
    needsScroll,
    setPage,
    resetPage,
  } = useTablePagination(filteredRooms, pageSize);

  useEffect(() => {
    resetPage();
  }, [search, occupancyFilter, rooms, resetPage]);

  if (rooms.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No rooms yet.{" "}
        <Link href="/admin/rooms" className="underline">
          Add a room
        </Link>
      </p>
    );
  }

  const toolbar = (
    <TableToolbar
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search room or tenant…"
      searchLabel="Search rooms"
      pageSize={pageSize}
      onPageSizeChange={setPageSize}
      filters={[
        {
          value: occupancyFilter,
          onValueChange: setOccupancyFilter,
          placeholder: "Occupancy",
          options: [
            { value: "all", label: "All rooms" },
            { value: "open", label: "Has space" },
            { value: "full", label: "Full" },
            { value: "empty", label: "Empty" },
          ],
        },
      ]}
    />
  );

  if (filteredRooms.length === 0) {
    return (
      <>
        {toolbar}
        <TableEmptyState
          title="No matching rooms"
          description="Try a different search or clear the occupancy filter."
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <Table
        containerClassName={
          needsScroll ? TABLE_SCROLL_CONTAINER_CLASS : undefined
        }
      >
        <TableHeader
          className={needsScroll ? TABLE_STICKY_HEADER_CLASS : undefined}
        >
          <TableRow>
            <TableHead>Room</TableHead>
            <TableHead>Occupancy</TableHead>
            <TableHead>Rent</TableHead>
            <TableHead>Tenants</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageItems.map((room) => (
            <TableRow key={room.id}>
              <TableCell className="font-medium">{room.name}</TableCell>
              <TableCell>
                {room.tenants.length}/{room.capacity}
              </TableCell>
              <TableCell>{formatPeso(room.monthlyRent)}</TableCell>
              <TableCell className="whitespace-normal">
                {room.tenants.length
                  ? room.tenants.map((t) => t.fullName).join(", ")
                  : "Empty"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        page={page}
        pageCount={pageCount}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
        label="rooms"
        pageSize={pageSize}
      />
    </>
  );
}

function ChargesDashboardTable({ charges }: { charges: DashboardCharge[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pageSize, setPageSize] = useState(TABLE_PAGE_SIZE);

  const filteredCharges = useMemo(() => {
    const query = search.trim().toLowerCase();

    return charges.filter((charge) => {
      if (statusFilter === "unpaid" && charge.status !== ChargeStatus.UNPAID) {
        return false;
      }
      if (
        statusFilter === "partial" &&
        charge.status !== ChargeStatus.PARTIAL
      ) {
        return false;
      }

      if (!query) return true;

      return (
        charge.tenantName.toLowerCase().includes(query) ||
        charge.description.toLowerCase().includes(query)
      );
    });
  }, [charges, search, statusFilter]);

  const {
    page,
    pageCount,
    pageItems,
    startIndex,
    endIndex,
    totalItems,
    needsScroll,
    setPage,
    resetPage,
  } = useTablePagination(filteredCharges, pageSize);

  useEffect(() => {
    resetPage();
  }, [search, statusFilter, charges, resetPage]);

  if (charges.length === 0) {
    return <p className="text-sm text-muted-foreground">All caught up.</p>;
  }

  const toolbar = (
    <TableToolbar
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search tenant or charge…"
      searchLabel="Search open charges"
      pageSize={pageSize}
      onPageSizeChange={setPageSize}
      filters={[
        {
          value: statusFilter,
          onValueChange: setStatusFilter,
          placeholder: "Status",
          options: [
            { value: "all", label: "All open" },
            { value: "unpaid", label: "Unpaid" },
            { value: "partial", label: "Partial" },
          ],
        },
      ]}
    />
  );

  if (filteredCharges.length === 0) {
    return (
      <>
        {toolbar}
        <TableEmptyState
          title="No matching charges"
          description="Try a different search or clear the status filter."
        />
      </>
    );
  }

  return (
    <>
      {toolbar}
      <Table
        containerClassName={
          needsScroll ? TABLE_SCROLL_CONTAINER_CLASS : undefined
        }
      >
        <TableHeader
          className={needsScroll ? TABLE_STICKY_HEADER_CLASS : undefined}
        >
          <TableRow>
            <TableHead>Tenant</TableHead>
            <TableHead>Due</TableHead>
            <TableHead>Balance</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageItems.map((charge) => (
            <TableRow key={charge.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{charge.tenantName}</p>
                  <p className="text-xs text-muted-foreground">
                    {charge.description}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                {format(new Date(charge.dueDate), "MMM d, yyyy")}
              </TableCell>
              <TableCell>{formatPeso(charge.remaining)}</TableCell>
              <TableCell>
                <ChargeStatusBadge
                  status={charge.status}
                  dueDate={new Date(charge.dueDate)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        page={page}
        pageCount={pageCount}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setPage}
        label="charges"
        pageSize={pageSize}
      />
    </>
  );
}

export function DashboardTables({
  rooms,
  openCharges,
}: {
  rooms: DashboardRoom[];
  openCharges: DashboardCharge[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="bg-white/80">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">Rooms</CardTitle>
          <CardDescription>Who is staying in each room</CardDescription>
        </CardHeader>
        <CardContent>
          <RoomsDashboardTable rooms={rooms} />
        </CardContent>
      </Card>

      <Card className="bg-white/80">
        <CardHeader>
          <CardTitle className="text-[#0c2d4e]">Open charges</CardTitle>
          <CardDescription>Unpaid and partially paid balances</CardDescription>
        </CardHeader>
        <CardContent>
          <ChargesDashboardTable charges={openCharges} />
        </CardContent>
      </Card>
    </div>
  );
}
