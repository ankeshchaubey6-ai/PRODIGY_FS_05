import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { AnalyticsCharts } from "@/features/admin/components/AnalyticsCharts";

export const metadata: Metadata = {
  title: "Analytics - Admin",
};

export default async function AdminAnalyticsPage() {
  const now = new Date();

  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    dailySignups,
    dailyPosts,
    dailyLikes,
    topHashtags,
    topUsers,
    visibilityBreakdown,
  ] = await Promise.all([
    prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT DATE_FORMAT(createdAt, '%Y-%m-%d') AS date, COUNT(*) AS count
      FROM User
      WHERE createdAt >= ${thirtyDaysAgo}
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
    prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT DATE_FORMAT(createdAt, '%Y-%m-%d') AS date, COUNT(*) AS count
      FROM Post
      WHERE createdAt >= ${thirtyDaysAgo} AND isDraft = false
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
    prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT DATE_FORMAT(createdAt, '%Y-%m-%d') AS date, COUNT(*) AS count
      FROM \`Like\`
      WHERE createdAt >= ${thirtyDaysAgo}
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
    prisma.hashtag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { posts: { _count: "desc" } },
      take: 10,
    }),
    prisma.user.findMany({
      orderBy: { recvFollows: { _count: "desc" } },
      take: 10,
      select: {
        id: true,
        name: true,
        username: true,
        avatarUrl: true,
        isVerified: true,
        _count: {
          select: {
            recvFollows: true,
            posts: true,
            likes: true,
          },
        },
      },
    }),
    prisma.$queryRaw<{ visibility: string; count: bigint }[]>`
      SELECT visibility, COUNT(*) AS count
      FROM Post
      WHERE isDraft = false
      GROUP BY visibility
    `,
  ]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Platform metrics over the last 30 days
        </p>
      </div>

      <AnalyticsCharts
        dailySignups={dailySignups.map((r) => ({
          date: r.date,
          count: Number(r.count),
        }))}
        dailyPosts={dailyPosts.map((r) => ({
          date: r.date,
          count: Number(r.count),
        }))}
        dailyLikes={dailyLikes.map((r) => ({
          date: r.date,
          count: Number(r.count),
        }))}
        topHashtags={topHashtags.map((h) => ({
          name: h.name,
          count: h._count.posts,
        }))}
        topUsers={topUsers}
        visibilityBreakdown={visibilityBreakdown.map((r) => ({
          visibility: r.visibility,
          count: Number(r.count),
        }))}
      />
    </div>
  );
}
