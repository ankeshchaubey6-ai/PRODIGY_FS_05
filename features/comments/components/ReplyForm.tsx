"use client";

import { useState, useRef, useTransition } from "react";
import { useUser } from "@clerk/nextjs";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Loader2, Send, X } from "lucide-react";
import { createReply } from "@/actions/comment.actions";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import type { ReplyWithDetails } from "@/types";

interface ReplyFormProps {
  commentId: string;
  currentUserId: string;
  onReplyAdded: (reply: ReplyWithDetails) => void;
  onCancel: () => void;
  autoFocus?: boolean;
}

export function ReplyForm({
  commentId,
  currentUserId,
  onReplyAdded,
  onCancel,
  autoFocus = false,
}: ReplyFormProps) {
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
        const reply = await createReply({ commentId, content: trimmed });
        setContent("");
        onReplyAdded(reply);
      } catch (error) {
        toast({
          title: "Failed to post reply",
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
    if (e.key === "Escape") {
      onCancel();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2.5 items-start">
      {clerkUser && (
        <div className="shrink-0 pt-0.5">
          <UserAvatar
            user={{
              name: clerkUser.fullName ?? clerkUser.username ?? "User",
              avatarUrl: clerkUser.imageUrl,
            }}
            size="xs"
          />
        </div>
      )}

      <div className="flex-1">
        <div
          className={cn(
            "flex items-end gap-2 rounded-xl border bg-muted/40 px-3 py-1.5 transition-colors",
            content.length > 0
              ? "border-primary/40 bg-background"
              : "border-border"
          )}
        >
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Write a reply…"
            autoFocus={autoFocus}
            rows={1}
            className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground resize-none focus:outline-none min-h-[20px] max-h-[100px] py-0.5"
          />

          {content.trim().length > 0 && (
            <Button
              type="submit"
              size="icon-sm"
              disabled={isPending}
              className="shrink-0 h-6 w-6 rounded-lg bg-primary hover:bg-primary/90"
            >
              {isPending ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Send className="w-3 h-3" />
              )}
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between mt-1 ml-1">
          <p className="text-[10px] text-muted-foreground">
            Esc to cancel · ⌘ + Enter to post
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="text-[10px] text-muted-foreground hover:text-foreground transition-colors flex items-center gap-0.5"
          >
            <X className="w-2.5 h-2.5" />
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}