"use client";

import { useState, useRef, useTransition } from "react";
import { useUser } from "@clerk/nextjs";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { createComment } from "@/actions/comment.actions";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import type { CommentWithDetails } from "@/types";

interface CommentFormProps {
  postId: string;
  currentUserId: string;
  onCommentAdded: (comment: CommentWithDetails) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function CommentForm({
  postId,
  currentUserId,
  onCommentAdded,
  placeholder = "Write a comment…",
  autoFocus = false,
}: CommentFormProps) {
  const { user: clerkUser } = useUser();
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || isPending) return;

    startTransition(async () => {
      try {
        const comment = await createComment({ postId, content: trimmed });
        setContent("");
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }
        onCommentAdded(comment);
      } catch (error) {
        toast({
          title: "Failed to post comment",
          description:
            error instanceof Error ? error.message : "Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    // Auto-resize textarea
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 items-start">
      {/* Avatar */}
      {clerkUser && (
        <div className="shrink-0 pt-0.5">
          <UserAvatar
            user={{
              name: clerkUser.fullName ?? clerkUser.username ?? "User",
              avatarUrl: clerkUser.imageUrl,
            }}
            size="sm"
          />
        </div>
      )}

      {/* Input area */}
      <div className="flex-1 relative">
        <div
          className={cn(
            "flex items-end gap-2 rounded-2xl border bg-muted/40 px-3 py-2 transition-colors",
            content.length > 0
              ? "border-primary/40 bg-background"
              : "border-border hover:border-border/80"
          )}
        >
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoFocus={autoFocus}
            rows={1}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none min-h-[24px] max-h-[120px] py-0.5"
          />

          {content.trim().length > 0 && (
            <Button
              type="submit"
              size="icon-sm"
              disabled={isPending || content.trim().length === 0}
              className="shrink-0 h-7 w-7 rounded-xl bg-primary hover:bg-primary/90 transition-all"
            >
              {isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </Button>
          )}
        </div>

        {content.length > 0 && (
          <p className="text-[10px] text-muted-foreground mt-1 ml-1">
            ⌘ + Enter to post
          </p>
        )}
      </div>
    </form>
  );
}