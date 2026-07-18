import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PostsTable } from "@/features/admin/components/PostsTable";

export const metadata: Metadata = {
  title: "Post Moderation — Admin",
};

interface AdminPostsPageProps {
  searchParams: {
    page?: string;
    search?: string;
    visibility?: string;
  };
}

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  const page = parseInt(searchParams.page ?? "1");
  const pageSize = 20;
  const search = searchParams.search ?? "";
  const visibility = searchParams.visibility;

  const where = {
    isDraft: false,
    ...(search && {
      OR: [
        { content: { contains: search, mode: "insensitive" as const } },
        {
          author: {
            username: { contains: search, mode: "insensitive" as const },
          },
        },
      ],
    }),
    ...(visibility &&
      visibility !== "ALL" && {
        visibility: visibility as "PUBLIC" | "FOLLOWERS" | "PRIVATE",
      }),
  };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            isVerified: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
            bookmarks: true,
            reports: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.post.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Post Moderation
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {total.toLocaleString()} total posts
        </p>
      </div>

      <PostsTable
        posts={posts as any}
        total={total}
        page={page}
        totalPages={totalPages}
        search={search}
        visibility={visibility ?? "ALL"}
      />
    </div>
  );
}