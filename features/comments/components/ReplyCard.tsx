"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { formatDate, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteReply } from "@/actions/comment.actions";
import { toast } from "@/components/ui/use-toast";
import { toggleLike } from "@/actions/like.actions";
import { Heart, MoreHorizontal, Trash2 } from "lucide-react";
import { formatCount } from "@/lib/utils";
import type { ReplyWithDetails } from "@/types";

interface ReplyCardProps {
  reply: ReplyWithDetails;
  currentUserId: string;
  onDeleted: (replyId: string) => void;
}

export function ReplyCard({ reply, currentUserId, onDeleted }: ReplyCardProps) {
  const { user: clerkUser } = useUser();
  const [isLiked, setIsLiked] = useState(reply.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(reply._count.likes);
  const [likePending, startLikeTransition] = useTransition();
  const [deletePending, startDeleteTransition] = useTransition();
  const [menuOpen, setMenuOpen] = useState(false);

  const isOwner = clerkUser?.id === reply.author.clerkId;

  const handleLike = () => {
    startLikeTransition(async () => {
      const prev = isLiked;
      setIsLiked(!prev);
      setLikeCount((c) => (prev ? c - 1 : c + 1));
      try {
        const result = await toggleLike({ replyId: reply.id });
        setIsLiked(result.liked);
        setLikeCount(result.count);
      } catch {
        setIsLiked(prev);
        setLikeCount((c) => (prev ? c + 1 : c - 1));
        toast({ title: "Failed to like reply", variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    setMenuOpen(false);
    startDeleteTransition(async () => {
      try {
        await deleteReply(reply.id);
        onDeleted(reply.id);
        toast({ title: "Reply deleted" });
      } catch {
        toast({ title: "Failed to delete reply", variant: "destructive" });
      }
    });
  };

  return (
    <div className="flex gap-2.5 group">
      {/* Avatar */}
      <Link
        href={ROUTES.profile(reply.author.username)}
        className="shrink-0"
      >
        <UserAvatar user={reply.author} size="xs" showVerified={false} />
      </Link>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Link
              href={ROUTES.profile(reply.author.username)}
              className="flex items-center gap-1 group/link"
            >
              <span className="font-semibold text-xs text-foreground hover:underline">
                {reply.author.name}
              </span>
              {reply.author.isVerified && <VerifiedBadge size="sm" />}
            </Link>
            <span className="text-muted-foreground text-[10px]">
              @{reply.author.username}
            </span>
            <span className="text-muted-foreground text-[10px]">·</span>
            <span className="text-muted-foreground text-[10px]">
              {formatDate(reply.createdAt)}
            </span>
          </div>

          {isOwner && (
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <button className="p-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 shrink-0">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32">
                <DropdownMenuItem
                  onClick={handleDelete}
                  disabled={deletePending}
                  className="text-destructive focus:text-destructive text-xs"
                >
                  <Trash2 className="w-3 h-3 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Reply text */}
        <p className="text-xs text-foreground leading-relaxed mt-0.5 whitespace-pre-wrap break-words">
          {reply.content}
        </p>

        {/* Like action */}
        <div className="-ml-2 mt-0.5">
          <button
            onClick={handleLike}
            disabled={likePending}
            className={cn(
              "group/like flex items-center gap-1 px-2 py-1 rounded-lg transition-all text-[11px]",
              isLiked
                ? "text-red-500"
                : "text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
            )}
          >
            <Heart
              className={cn(
                "w-3 h-3 transition-all group-hover/like:scale-110",
                isLiked && "fill-current"
              )}
            />
            {likeCount > 0 && (
              <span className="tabular-nums">{formatCount(likeCount)}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}