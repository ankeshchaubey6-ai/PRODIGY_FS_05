import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/layout/Sidebar";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Navbar } from "@/components/layout/Navbar";
import { getSuggestedUsers } from "@/actions/user.actions";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    redirect("/sign-in");
  }

  // Fetch DB user
  let dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
    include: {
      _count: {
        select: {
          posts: true,
          sentFollows: true,
          recvFollows: true,
        },
      },
    },
  });

  // Auto-create user in DB if not found (first login before webhook fires)
  if (!dbUser) {
    const email =
      clerkUser.emailAddresses.find(
        (e) => e.id === clerkUser.primaryEmailAddressId
      )?.emailAddress ?? "";

    const name =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      "User";

    const baseUsername =
      clerkUser.username ||
      email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20) ||
      "user";

    let username = baseUsername;
    let attempt = 0;
    while (true) {
      const existing = await prisma.user.findUnique({ where: { username } });
      if (!existing) break;
      attempt++;
      username = `${baseUsername}${attempt}`;
    }

    dbUser = await prisma.user.create({
      data: {
        clerkId: clerkUser.id,
        username,
        email,
        name,
        avatarUrl: clerkUser.imageUrl || null,
      },
      include: {
        _count: {
          select: {
            posts: true,
            sentFollows: true,
            recvFollows: true,
          },
        },
      },
    });
  }

  // Fetch suggested users for the right sidebar
  const suggestedUsers = await getSuggestedUsers(5);

  // Fetch unread notification count
  const unreadCount = await prisma.notification.count({
    where: {
      recipientId: dbUser.id,
      isRead: false,
    },
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Top navbar (mobile) */}
      <Navbar user={dbUser} unreadCount={unreadCount} />

      <div className="flex max-w-7xl mx-auto px-0 sm:px-4 lg:px-6">
        {/* Left sidebar */}
        <Sidebar user={dbUser} unreadCount={unreadCount} />

        {/* Main content */}
        <main className="flex-1 min-w-0 border-x border-border">
          {children}
        </main>

        {/* Right sidebar */}
        <RightSidebar
          currentUser={dbUser}
          suggestedUsers={suggestedUsers}
        />
      </div>

      {/* Mobile bottom nav */}
      <MobileNav user={dbUser} unreadCount={unreadCount} />

      {/* Bottom padding for mobile nav */}
      <div className="h-16 md:hidden" />
    </div>
  );
}