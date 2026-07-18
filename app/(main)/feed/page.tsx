import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/clerk";
import { redirect } from "next/navigation";
import { getFeedPosts } from "@/actions/post.actions";
import { FeedClient } from "@/features/posts/components/FeedClient";
import { InlineFeedCreatePost } from "@/features/posts/components/InlineFeedCreatePost";

export const metadata: Metadata = {
  title: "Home",
};

export default async function FeedPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/sign-in");

  const initialData = await getFeedPosts();

  return (
    <div className="min-h-screen">
      {/* Feed header */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3">
        <h1 className="font-bold text-lg text-foreground">Home</h1>
      </div>

      {/* Inline create post */}
      <div className="border-b border-border">
        <InlineFeedCreatePost user={me} />
      </div>

      <FeedClient initialData={initialData} />
    </div>
  );
}