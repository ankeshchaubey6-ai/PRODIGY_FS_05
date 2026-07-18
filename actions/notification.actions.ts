"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import { revalidatePath } from "next/cache";

/**
 * Mark a single notification as read.
 */
export async function markNotificationRead(
  notificationId: string
): Promise<void> {
  const me = await requireUser();

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    select: { recipientId: true },
  });

  if (!notification) return;
  if (notification.recipientId !== me.id) return;

  await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
}

/**
 * Mark multiple notifications as read by IDs.
 */
export async function markNotificationsRead(ids: string[]): Promise<void> {
  const me = await requireUser();

  await prisma.notification.updateMany({
    where: {
      id: { in: ids },
      recipientId: me.id,
    },
    data: { isRead: true },
  });

  revalidatePath("/notifications");
}

/**
 * Mark all of the current user's notifications as read.
 */
export async function markAllNotificationsRead(): Promise<void> {
  const me = await requireUser();

  await prisma.notification.updateMany({
    where: {
      recipientId: me.id,
      isRead: false,
    },
    data: { isRead: true },
  });

  revalidatePath("/notifications");
}

/**
 * Get paginated notifications for the current user.
 */
export async function getNotifications(
  cursor?: string,
  limit = 20
) {
  const me = await requireUser();

  const notifications = await prisma.notification.findMany({
    where: { recipientId: me.id },
    include: {
      trigger: {
        select: {
          id: true,
          name: true,
          username: true,
          avatarUrl: true,
          isVerified: true,
          clerkId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = notifications.length > limit;
  const data = hasMore ? notifications.slice(0, -1) : notifications;
  const nextCursor = hasMore ? data[data.length - 1]?.id ?? null : null;

  return { data, nextCursor, hasMore };
}

/**
 * Get unread notification count.
 */
export async function getUnreadNotificationCount(): Promise<number> {
  const me = await requireUser();

  return prisma.notification.count({
    where: {
      recipientId: me.id,
      isRead: false,
    },
  });
}

/**
 * Delete a notification.
 */
export async function deleteNotification(
  notificationId: string
): Promise<void> {
  const me = await requireUser();

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    select: { recipientId: true },
  });

  if (!notification || notification.recipientId !== me.id) return;

  await prisma.notification.delete({ where: { id: notificationId } });

  revalidatePath("/notifications");
}

/**
 * Create a system notification (admin use).
 */
export async function createSystemNotification(
  recipientId: string,
  message: string
): Promise<void> {
  const me = await requireUser();
  if (me.role !== "ADMIN") throw new Error("Forbidden");

  await prisma.notification.create({
    data: {
      recipientId,
      type: "SYSTEM",
    },
  });
}