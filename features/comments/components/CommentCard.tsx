"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { formatDate, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { ReplyForm } from "@/features/comments/components/ReplyForm";
import { ReplyCard } from "@/features/comments/components/ReplyCard";
import { CommentLikeButton } from "@/features/comments/components/CommentLikeButtom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteComment } from "@/actions/comment.actions";
import { toast } from "@/components/ui/use-toast";
import {
  MoreHorizontal,
  MessageCircle,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import type { CommentWithDetails, ReplyWithDetails } from "@/types";
import { useUser } from "@clerk/nextjs";

interface CommentCardProps {
  comment: CommentWithDetails;
  postId: string;
  currentUserId: string;
  onDeleted: (commentId: string) => void;
  onUpdated: (comment: CommentWithDetails) => void;
}

export function CommentCard({
  comment,
  postId,
  currentUserId,
  onDeleted,
  onUpdated,
}: CommentCardProps) {
  const { user: clerkUser } = useUser();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState<ReplyWithDetails[]>([]);
  const [repliesLoaded, setRepliesLoaded] = useState(false);
  const [repliesLoading, setRepliesLoading] = useState(false);
  const [replyCount, setReplyCount] = useState(comment._count.replies);
  const [likeCount, setLikeCount] = useState(comment._count.likes);
  const [isLiked, setIsLiked] = useState(comment.isLiked ?? false);
  const [isPending, startTransition] = useTransition();
  const [menuOpen, setMenuOpen] = useState(false);

  const isOwner = clerkUser?.id === comment.author.clerkId;

  const handleLoadReplies = async () => {
    if (repliesLoaded) {
      setShowReplies((prev) => !prev);
      return;
    }
    setRepliesLoading(true);
    try {
      const res = await fetch(
        `/api/comments/${comment.id}/replies?limit=20`
      );
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setReplies(json.data);
      setRepliesLoaded(true);
      setShowReplies(true);
    } catch {
      toast({ title: "Failed to load replies", variant: "destructive" });
    } finally {
      setRepliesLoading(false);
    }
  };

  const handleReplyAdded = (reply: ReplyWithDetails) => {
    setReplies((prev) => [...prev, reply]);
    setReplyCount((c) => c + 1);
    setShowReplies(true);
    setRepliesLoaded(true);
    setShowReplyForm(false);
  };

  const handleReplyDeleted = (replyId: string) => {
    setReplies((prev) => prev.filter((r) => r.id !== replyId));
    setReplyCount((c) => Math.max(0, c - 1));
  };

  const handleDelete = () => {
    setMenuOpen(false);
    startTransition(async () => {
      try {
        await deleteComment(comment.id);
        onDeleted(comment.id);
        toast({ title: "Comment deleted" });
      } catch {
        toast({ title: "Failed to delete comment", variant: "destructive" });
      }
    });
  };

  return (
    <div className="px-4 py-3 group">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="shrink-0">
          <Link href={ROUTES.profile(comment.author.username)}>
            <UserAvatar user={comment.author} size="sm" showVerified={false} />
          </Link>
        </div>

        {/* Content bubble */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <Link
                href={ROUTES.profile(comment.author.username)}
                className="flex items-center gap-1 group/link"
              >
                <span className="font-semibold text-sm text-foreground hover:underline">
                  {comment.author.name}
                </span>
                {comment.author.isVerified && <VerifiedBadge size="sm" />}
              </Link>
              <span className="text-muted-foreground text-xs">
                @{comment.author.username}
              </span>
              <span className="text-muted-foreground text-xs">·</span>
              <span className="text-muted-foreground text-xs">
                {formatDate(comment.createdAt)}
              </span>
            </div>

            {/* Menu */}
            {isOwner && (
              <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <button className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 shrink-0">
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                  <DropdownMenuItem
                    onClick={handleDelete}
                    disabled={isPending}
                    className="text-destructive focus:text-destructive text-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Comment text */}
          <p className="text-sm text-foreground leading-relaxed mt-0.5 whitespace-pre-wrap break-words">
            {comment.content}
          </p>

          {/* Action row */}
          <div className="flex items-center gap-0 mt-1 -ml-2">
            {/* Like button */}
            <CommentLikeButton
              commentId={comment.id}
              initialLiked={isLiked}
              initialCount={likeCount}
              onLikeChange={(liked, count) => {
                setIsLiked(liked);
                setLikeCount(count);
              }}
            />

            {/* Reply button */}
            <button
              onClick={() => setShowReplyForm((prev) => !prev)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-muted-foreground hover:text-blue-400 hover:bg-blue-400/10 transition-all text-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Reply
            </button>

            {/* Show replies */}
            {replyCount > 0 && (
              <button
                onClick={handleLoadReplies}
                disabled={repliesLoading}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all text-xs"
              >
                {repliesLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : showReplies ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
                {replyCount} {replyCount === 1 ? "reply" : "replies"}
              </button>
            )}
          </div>

          {/* Reply form */}
          {showReplyForm && (
            <div className="mt-3">
              <ReplyForm
                commentId={comment.id}
                currentUserId={currentUserId}
                onReplyAdded={handleReplyAdded}
                onCancel={() => setShowReplyForm(false)}
                autoFocus
              />
            </div>
          )}

          {/* Replies list */}
          {showReplies && replies.length > 0 && (
            <div className="mt-3 space-y-3 border-l-2 border-border pl-3">
              {replies.map((reply) => (
                <ReplyCard
                  key={reply.id}
                  reply={reply}
                  currentUserId={currentUserId}
                  onDeleted={handleReplyDeleted}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}