import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StatsGrid } from "@/features/admin/components/StatsGrid";
import { RecentActivity } from "@/features/admin/components/RecentActivity";
import { PlatformChart } from "@/features/admin/components/PlatformChart";
import { QuickActions } from "@/features/admin/components/QuickActions";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

async function getDashboardStats() {
  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 7);
  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const [
    totalUsers,
    totalPosts,
    totalComments,
    totalLikes,
    newUsersToday,
    newPostsToday,
    newUsersThisWeek,
    newPostsThisWeek,
    pendingReports,
    totalFollows,
    totalBookmarks,
    // Last 7 days daily breakdown
    dailyUsers,
    dailyPosts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.post.count({ where: { isDraft: false } }),
    prisma.comment.count(),
    prisma.like.count(),
    prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.post.count({
      where: { createdAt: { gte: todayStart }, isDraft: false },
    }),
    prisma.user.count({ where: { createdAt: { gte: weekStart } } }),
    prisma.post.count({
      where: { createdAt: { gte: weekStart }, isDraft: false },
    }),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.follow.count(),
    prisma.bookmark.count(),
    // Group users by day for chart
    prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m-%d') AS date,
        COUNT(*) AS count
      FROM \`User\`
      WHERE createdAt >= ${weekStart}
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
    // Group posts by day for chart
    prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m-%d') AS date,
        COUNT(*) AS count
      FROM \`Post\`
      WHERE createdAt >= ${weekStart} AND isDraft = false
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
  ]);

  return {
    totalUsers,
    totalPosts,
    totalComments,
    totalLikes,
    newUsersToday,
    newPostsToday,
    newUsersThisWeek,
    newPostsThisWeek,
    pendingReports,
    totalFollows,
    totalBookmarks,
    dailyUsers: dailyUsers.map((r) => ({
      date: r.date,
      count: Number(r.count),
    })),
    dailyPosts: dailyPosts.map((r) => ({
      date: r.date,
      count: Number(r.count),
    })),
  };
}

async function getRecentActivity() {
  const [recentUsers, recentPosts, recentReports] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        username: true,
        avatarUrl: true,
        createdAt: true,
        role: true,
        isVerified: true,
      },
    }),
    prisma.post.findMany({
      where: { isDraft: false },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        author: {
          select: {
            name: true,
            username: true,
            avatarUrl: true,
          },
        },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.report.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        reporter: {
          select: { name: true, username: true, avatarUrl: true },
        },
        post: { select: { id: true, content: true } },
      },
    }),
  ]);

  return { recentUsers, recentPosts, recentReports };
}

export default async function AdminDashboardPage() {
  const [stats, activity] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(),
  ]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Platform overview and quick actions
        </p>
      </div>

      {/* Quick actions */}
      <QuickActions pendingReports={stats.pendingReports} />

      {/* Stats grid */}
      <StatsGrid stats={stats} />

      {/* Chart + recent activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <PlatformChart
            dailyUsers={stats.dailyUsers}
            dailyPosts={stats.dailyPosts}
          />
        </div>
        <div>
          <RecentActivity activity={activity} />
        </div>
      </div>
    </div>
  );
}
