"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/clerk";
import { revalidatePath } from "next/cache";
import type { Role } from "@prisma/client";

/**
 * Update a user's role (USER ↔ ADMIN).
 */
export async function adminUpdateUserRole(
  userId: string,
  role: Role
): Promise<void> {
  const admin = await requireAdmin();

  if (userId === admin.id) {
    throw new Error("Cannot change your own role");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  await prisma.adminLog.create({
    data: {
      adminId: admin.id,
      action: "UPDATE_USER_ROLE",
      targetId: userId,
      details: { role },
    },
  });

  revalidatePath("/admin/users");
}

/**
 * Toggle a user's verified status.
 */
export async function adminToggleUserVerified(
  userId: string,
  verified: boolean
): Promise<void> {
  await requireAdmin();

  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { isVerified: verified },
  });

  if (admin) {
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: verified ? "VERIFY_USER" : "UNVERIFY_USER",
        targetId: userId,
      },
    });
  }

  revalidatePath("/admin/users");
}

/**
 * Admin hard-delete a user and all their data.
 */
export async function adminDeleteUser(userId: string): Promise<void> {
  const admin = await requireAdmin();

  if (userId === admin.id) {
    throw new Error("Cannot delete your own account");
  }

  await prisma.adminLog.create({
    data: {
      adminId: admin.id,
      action: "DELETE_USER",
      targetId: userId,
    },
  });

  // Cascade handled by Prisma schema
  await prisma.user.delete({ where: { id: userId } });

  revalidatePath("/admin/users");
}

/**
 * Admin delete a post.
 */
export async function adminDeletePost(postId: string): Promise<void> {
  const admin = await requireAdmin();

  await prisma.adminLog.create({
    data: {
      adminId: admin.id,
      action: "DELETE_POST",
      targetId: postId,
    },
  });

  await prisma.post.delete({ where: { id: postId } });

  revalidatePath("/admin/posts");
}

/**
 * Update a report's status.
 */
export async function adminUpdateReportStatus(
  reportId: string,
  status: "REVIEWED" | "RESOLVED" | "DISMISSED"
): Promise<void> {
  const admin = await requireAdmin();

  await prisma.report.update({
    where: { id: reportId },
    data: { status },
  });

  await prisma.adminLog.create({
    data: {
      adminId: admin.id,
      action: "UPDATE_REPORT_STATUS",
      targetId: reportId,
      details: { status },
    },
  });

  revalidatePath("/admin");
}

/**
 * Get admin logs with pagination.
 */
export async function getAdminLogs(page = 1, limit = 20) {
  await requireAdmin();

  const [logs, total] = await Promise.all([
    prisma.adminLog.findMany({
      include: {
        admin: {
          select: { name: true, username: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.adminLog.count(),
  ]);

  return { logs, total, totalPages: Math.ceil(total / limit) };
}

/**
 * Get platform stats for the admin API.
 */
export async function getAdminStats() {
  await requireAdmin();

  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const [
    totalUsers,
    totalPosts,
    totalComments,
    totalLikes,
    newUsersToday,
    newPostsToday,
    pendingReports,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.post.count({ where: { isDraft: false } }),
    prisma.comment.count(),
    prisma.like.count(),
    prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.post.count({
      where: { createdAt: { gte: todayStart }, isDraft: false },
    }),
    prisma.report.count({ where: { status: "PENDING" } }),
  ]);

  return {
    totalUsers,
    totalPosts,
    totalComments,
    totalLikes,
    newUsersToday,
    newPostsToday,
    pendingReports,
  };
}