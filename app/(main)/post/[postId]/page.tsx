import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/clerk";
import { PostCard } from "@/features/posts/components/PostCard";
import { CommentSection } from "@/features/comments/components/CommentSection";

interface PostPageProps {
  params: { postId: string };
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { id: params.postId },
    include: { author: true },
  });

  if (!post) return { title: "Post not found" };

  return {
    title: `${post.author.name}: "${post.content.slice(0, 60)}${
      post.content.length > 60 ? "…" : ""
    }"`,
    description: post.content.slice(0, 160),
    openGraph: {
      title: `${post.author.name} on SMP`,
      description: post.content.slice(0, 160),
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const me = await getCurrentUser();

  const post = await prisma.post.findUnique({
    where: { id: params.postId },
    include: {
      author: true,
      media: { orderBy: { order: "asc" } },
      _count: {
        select: {
          likes: true,
          comments: true,
          bookmarks: true,
        },
      },
    },
  });

  if (!post) notFound();

  // Attach like/bookmark for the current user
  const [liked, bookmarked] = me
    ? await Promise.all([
        prisma.like.findUnique({
          where: {
            userId_postId: { userId: me.id, postId: post.id },
          },
        }),
        prisma.bookmark.findUnique({
          where: {
            userId_postId: { userId: me.id, postId: post.id },
          },
        }),
      ])
    : [null, null];

  const postWithMeta = {
    ...post,
    isLiked: !!liked,
    isBookmarked: !!bookmarked,
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3 flex items-center gap-3">
        <Link
          href="/feed"
          className="p-1.5 rounded-xl hover:bg-accent transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-bold text-base text-foreground">Post</h1>
      </div>

      {/* Post */}
      <div className="border-b border-border">
        <PostCard post={postWithMeta} showFullContent />
      </div>

      {/* Comments */}
      <CommentSection
        postId={post.id}
        currentUserId={me?.id ?? ""}
        commentCount={post._count.comments}
      />
    </div>
  );
}