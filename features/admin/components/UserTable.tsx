"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Shield,
  ShieldOff,
  BadgeCheck,
  BadgeX,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDate, formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import {
  adminUpdateUserRole,
  adminToggleUserVerified,
  adminDeleteUser,
} from "@/actions/admin.actions";
import { toast } from "@/components/ui/use-toast";
import { useDebounce } from "@/hooks/useDebounce";
import type { User } from "@prisma/client";
import { cn } from "@/lib/utils";

interface TableUser extends User {
  _count: {
    posts: number;
    recvFollows: number;
    sentFollows: number;
  };
}

interface UsersTableProps {
  users: TableUser[];
  total: number;
  page: number;
  totalPages: number;
  search: string;
  role: string;
}

export function UsersTable({
  users: initialUsers,
  total,
  page,
  totalPages,
  search,
  role,
}: UsersTableProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(search);
  const [users, setUsers] = useState(initialUsers);
  const [isPending, startTransition] = useTransition();
  const debouncedSearch = useDebounce(searchValue, 400);

  // Sync search to URL
  const handleSearch = (val: string) => {
    setSearchValue(val);
    const params = new URLSearchParams();
    if (val) params.set("search", val);
    if (role && role !== "ALL") params.set("role", role);
    router.push(`/admin/users?${params.toString()}`);
  };

  const handleRoleFilter = (val: string) => {
    const params = new URLSearchParams();
    if (searchValue) params.set("search", searchValue);
    if (val && val !== "ALL") params.set("role", val);
    router.push(`/admin/users?${params.toString()}`);
  };

  const handleToggleRole = (userId: string, currentRole: string) => {
    startTransition(async () => {
      try {
        const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
        await adminUpdateUserRole(userId, newRole as "USER" | "ADMIN");
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, role: newRole as any } : u
          )
        );
        toast({ title: `User role updated to ${newRole}` });
      } catch {
        toast({ title: "Failed to update role", variant: "destructive" });
      }
    });
  };

  const handleToggleVerified = (userId: string, current: boolean) => {
    startTransition(async () => {
      try {
        await adminToggleUserVerified(userId, !current);
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, isVerified: !current } : u
          )
        );
        toast({
          title: !current ? "User verified" : "Verification removed",
        });
      } catch {
        toast({ title: "Failed to update verification", variant: "destructive" });
      }
    });
  };

  const handleDelete = (userId: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to delete "${name}"? This cannot be undone.`
      )
    )
      return;

    startTransition(async () => {
      try {
        await adminDeleteUser(userId);
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        toast({ title: "User deleted" });
      } catch {
        toast({ title: "Failed to delete user", variant: "destructive" });
      }
    });
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-border">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, username, or email…"
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 h-9 rounded-xl"
          />
        </div>
        <select
          value={role}
          onChange={(e) => handleRoleFilter(e.target.value)}
          className="h-9 px-3 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="ALL">All roles</option>
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                User
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                Stats
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                Joined
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Role
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-accent/30 transition-colors"
                >
                  {/* User info */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        user={user}
                        size="sm"
                        showVerified={false}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium text-foreground truncate max-w-[140px]">
                            {user.name}
                          </p>
                          {user.isVerified && (
                            <BadgeCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Stats */}
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatCount(user._count.posts)} posts</span>
                      <span>
                        {formatCount(user._count.recvFollows)} followers
                      </span>
                    </div>
                  </td>

                  {/* Joined */}
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </span>
                  </td>

                  {/* Role badge */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                        user.role === "ADMIN"
                          ? "text-orange-400 bg-orange-400/10 border-orange-400/20"
                          : "text-muted-foreground bg-muted border-border"
                      )}
                    >
                      {user.role}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {/* View profile */}
                      <Link
                        href={ROUTES.profile(user.username)}
                        target="_blank"
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                        title="View profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      {/* Toggle verified */}
                      <button
                        onClick={() =>
                          handleToggleVerified(user.id, user.isVerified)
                        }
                        disabled={isPending}
                        className={cn(
                          "p-1.5 rounded-lg transition-colors",
                          user.isVerified
                            ? "text-primary hover:text-primary/80 hover:bg-primary/10"
                            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                        )}
                        title={
                          user.isVerified
                            ? "Remove verification"
                            : "Verify user"
                        }
                      >
                        {user.isVerified ? (
                          <BadgeCheck className="w-3.5 h-3.5" />
                        ) : (
                          <BadgeX className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Toggle admin role */}
                      <button
                        onClick={() =>
                          handleToggleRole(user.id, user.role)
                        }
                        disabled={isPending}
                        className={cn(
                          "p-1.5 rounded-lg transition-colors",
                          user.role === "ADMIN"
                            ? "text-orange-400 hover:text-orange-400/80 hover:bg-orange-400/10"
                            : "text-muted-foreground hover:text-orange-400 hover:bg-orange-400/10"
                        )}
                        title={
                          user.role === "ADMIN"
                            ? "Remove admin"
                            : "Make admin"
                        }
                      >
                        {user.role === "ADMIN" ? (
                          <ShieldOff className="w-3.5 h-3.5" />
                        ) : (
                          <Shield className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() =>
                          handleDelete(user.id, user.name)
                        }
                        disabled={isPending}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of{" "}
            {total.toLocaleString()} users
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page <= 1}
              onClick={() =>
                router.push(`/admin/users?page=${page - 1}&search=${search}`)
              }
              className="rounded-xl"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-xs font-medium px-3 py-1.5 bg-muted rounded-lg">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page >= totalPages}
              onClick={() =>
                router.push(`/admin/users?page=${page + 1}&search=${search}`)
              }
              className="rounded-xl"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}