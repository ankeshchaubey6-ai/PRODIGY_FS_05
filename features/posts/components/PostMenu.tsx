"use client";

import { useState, useTransition } from "react";
import { useUser } from "@clerk/nextjs";
import {
  MoreHorizontal,
  Trash2,
  Edit,
  Pin,
  Flag,
  Copy,
  Link as LinkIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deletePost, togglePinPost } from "@/actions/post.actions";
import { toast } from "@/components/ui/use-toast";
import { ROUTES } from "@/lib/constants";
import type { PostWithDetails } from "@/types";
import { useRouter } from "next/navigation";

interface PostMenuProps {
  post: PostWithDetails;
  onDeleted?: (postId: string) => void;
  onUpdated?: (post: PostWithDetails) => void;
}

export function PostMenu({ post, onDeleted, onUpdated }: PostMenuProps) {
  const { user: clerkUser } = useUser();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const isOwner = clerkUser?.id === post.author.clerkId;

  const handleDelete = () => {
    setOpen(false);
    startTransition(async () => {
      try {
        await deletePost(post.id);
        onDeleted?.(post.id);
        toast({ title: "Post deleted" });
      } catch {
        toast({
          title: "Failed to delete post",
          variant: "destructive",
        });
      }
    });
  };

  const handlePin = () => {
    setOpen(false);
    startTransition(async () => {
      try {
        await togglePinPost(post.id);
        onUpdated?.({ ...post, isPinned: !post.isPinned });
        toast({
          title: post.isPinned ? "Post unpinned" : "Post pinned",
        });
      } catch {
        toast({ title: "Failed to pin post", variant: "destructive" });
      }
    });
  };

  const handleCopyLink = async () => {
    setOpen(false);
    const url = `${window.location.origin}${ROUTES.post(post.id)}`;
    await navigator.clipboard.writeText(url);
    toast({ title: "Link copied to clipboard!" });
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          disabled={isPending}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopyLink}>
          <LinkIcon className="w-4 h-4 mr-2" />
          Copy link
        </DropdownMenuItem>

        {isOwner && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handlePin}
              disabled={isPending}
            >
              <Pin className="w-4 h-4 mr-2" />
              {post.isPinned ? "Unpin post" : "Pin post"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setOpen(false);
                router.push(`${ROUTES.post(post.id)}?edit=true`);
              }}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit post
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleDelete}
              disabled={isPending}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete post
            </DropdownMenuItem>
          </>
        )}

        {!isOwner && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => {
                setOpen(false);
                router.push(`${ROUTES.post(post.id)}?report=true`);
              }}
            >
              <Flag className="w-4 h-4 mr-2" />
              Report post
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}