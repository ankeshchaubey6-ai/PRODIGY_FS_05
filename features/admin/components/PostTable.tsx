"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDate, formatCount, truncateText } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { adminDeletePost } from "@/actions/admin.actions";
import { toast } from "@/components/ui/use-toast";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";

interface TablePost {
  id: string;
  content: string;
  visibility: string;
  createdAt: Date;
  author: {
    id: string;
    name: string;
    username: string;
    avatarUrl: string | null;
    isVerified: boolean;
  };
  _count: {
    likes: number;
    comments: number;
    bookmarks: number;
    reports: number;
  };
}

interface PostsTableProps {
  posts: TablePost[];
  total: number;
  page: number;
  totalPages: number;
  search: string;
  visibility: string;
}

const VISIBILITY_COLORS: Record<string, string> = {
  PUBLIC: "text-green-400 bg-green-400/10 border-green-400/20",
  FOLLOWERS: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  PRIVATE: "text-zinc-400 bg-zinc-400/10 border-zinc-400/20",
};

export function PostsTable({
  posts: initialPosts,
  total,
  page,
  totalPages,
  search,
  visibility,
}: PostsTableProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(search);
  const [posts, setPosts] = useState(initialPosts);
  const [isPending, startTransition] = useTransition();

  const handleSearch = (val: string) => {
    setSearchValue(val);
    const params = new URLSearchParams();
    if (val) params.set("search", val);
    if (visibility && visibility !== "ALL") params.set("visibility", visibility);
    router.push(`/admin/posts?${params.toString()}`);
  };

  const handleVisibilityFilter = (val: string) => {
    const params = new URLSearchParams();
    if (searchValue) params.set("search", searchValue);
    if (val && val !== "ALL") params.set("visibility", val);
    router.push(`/admin/posts?${params.toString()}`);
  };

  const handleDelete = (postId: string) => {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    startTransition(async () => {
      try {
        await adminDeletePost(postId);
        setPosts((prev) => prev.filter((p) => p.id !== postId));
        toast({ title: "Post deleted" });
      } catch {
        toast({ title: "Failed to delete post", variant: "destructive" });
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
            placeholder="Search posts or authors…"
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 h-9 rounded-xl"
          />
        </div>
        <select
          value={visibility}
          onChange={(e) => handleVisibilityFilter(e.target.value)}
          className="h-9 px-3 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="ALL">All visibility</option>
          <option value="PUBLIC">Public</option>
          <option value="FOLLOWERS">Followers</option>
          <option value="PRIVATE">Private</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Post
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                Author
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                Engagement
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Status
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {posts.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  No posts found
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr
                  key={post.id}
                  className={cn(
                    "hover:bg-accent/30 transition-colors",
                    post._count.reports > 0 && "bg-orange-500/3"
                  )}
                >
                  {/* Content preview */}
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex items-start gap-2">
                      {post._count.reports > 0 && (
                        <Flag className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm text-foreground line-clamp-2 leading-snug">
                          {truncateText(post.content, 100)}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {formatDate(post.createdAt)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Author */}
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex items-center gap-2">
                      <UserAvatar
                        user={post.author}
                        size="xs"
                        showVerified={false}
                      />
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          {post.author.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          @{post.author.username}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Engagement */}
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-red-400" />
                        {formatCount(post._count.likes)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3 text-blue-400" />
                        {formatCount(post._count.comments)}
                      </span>
                      {post._count.reports > 0 && (
                        <span className="flex items-center gap-1 text-orange-400 font-medium">
                          <Flag className="w-3 h-3" />
                          {post._count.reports}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Visibility badge */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                        VISIBILITY_COLORS[post.visibility] ??
                          "text-muted-foreground bg-muted border-border"
                      )}
                    >
                      {post.visibility}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={ROUTES.post(post.id)}
                        target="_blank"
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                        title="View post"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        disabled={isPending}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Delete post"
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
            {total.toLocaleString()} posts
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page <= 1}
              onClick={() =>
                router.push(
                  `/admin/posts?page=${page - 1}&search=${search}`
                )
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
                router.push(
                  `/admin/posts?page=${page + 1}&search=${search}`
                )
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