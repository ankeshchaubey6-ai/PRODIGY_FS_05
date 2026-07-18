import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import type { User } from "@prisma/client";

/**
 * Get the current Clerk auth object.
 * Throws if called outside a request context.
 */
export async function getAuth() {
  return auth();
}

/**
 * Get the currently authenticated user from the database.
 * Returns null if not authenticated or user not found in DB.
 */
export async function getCurrentUser(): Promise<User | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  return user;
}

/**
 * Get the currently authenticated user or throw an error.
 * Use in server actions / route handlers that require auth.
 */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

/**
 * Require the current user to have ADMIN role.
 * Throws if not authenticated or not an admin.
 */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new Error("Forbidden: Admin access required");
  }
  return user;
}

/**
 * Check if a Clerk user already exists in the database.
 */
export async function getUserByClerkId(clerkId: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { clerkId },
  });
}

/**
 * Sync Clerk user data into our database.
 * Called from the webhook handler on user.created / user.updated.
 */
export async function syncClerkUser(clerkUserId: string): Promise<User> {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new Error("Could not fetch Clerk user");
  }

  const email =
    clerkUser.emailAddresses.find(
      (e) => e.id === clerkUser.primaryEmailAddressId
    )?.emailAddress ?? "";

  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    "Anonymous";

  const baseUsername =
    clerkUser.username ||
    email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20) ||
    "user";

  // Ensure username is unique
  let username = baseUsername;
  let attempt = 0;
  while (true) {
    const existing = await prisma.user.findUnique({ where: { username } });
    if (!existing || existing.clerkId === clerkUserId) break;
    attempt++;
    username = `${baseUsername}${attempt}`;
  }

  const user = await prisma.user.upsert({
    where: { clerkId: clerkUserId },
    create: {
      clerkId: clerkUserId,
      username,
      email,
      name,
      avatarUrl: clerkUser.imageUrl || null,
    },
    update: {
      name,
      email,
      avatarUrl: clerkUser.imageUrl || null,
    },
  });

  return user;
}