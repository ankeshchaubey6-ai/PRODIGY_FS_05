import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { UsersTable } from "@/features/admin/components/UsersTable";

export const metadata: Metadata = {
  title: "User Management — Admin",
};

interface AdminUsersPageProps {
  searchParams: {
    page?: string;
    search?: string;
    role?: string;
  };
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const page = parseInt(searchParams.page ?? "1");
  const pageSize = 20;
  const search = searchParams.search ?? "";
  const role = searchParams.role;

  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { username: { contains: search, mode: "insensitive" as const } },
        { email: { contains: search, mode: "insensitive" as const } },
      ],
    }),
    ...(role && role !== "ALL" && { role: role as "USER" | "ADMIN" }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        _count: {
          select: {
            posts: true,
            recvFollows: true,
            sentFollows: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          User Management
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {total.toLocaleString()} total users
        </p>
      </div>

      <UsersTable
        users={users as any}
        total={total}
        page={page}
        totalPages={totalPages}
        search={search}
        role={role ?? "ALL"}
      />
    </div>
  );
}