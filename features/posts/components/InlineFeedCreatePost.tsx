"use client";

import { useState } from "react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { CreatePostDialog } from "@/features/posts/components/CreatePostDialog";
import { Image as ImageIcon, Smile, MapPin } from "lucide-react";
import type { User } from "@prisma/client";

interface InlineFeedCreatePostProps {
  user: User;
}

export function InlineFeedCreatePost({ user }: InlineFeedCreatePostProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <div className="px-4 py-3">
        <div className="flex gap-3 items-start">
          <UserAvatar user={user} size="md" className="shrink-0 mt-0.5" />

          <div className="flex-1">
            {/* Fake textarea that opens dialog */}
            <button
              onClick={() => setDialogOpen(true)}
              className="w-full text-left px-4 py-2.5 rounded-xl border border-border bg-muted/40 hover:bg-muted/60 transition-colors text-sm text-muted-foreground"
            >
              What's on your mind, {user.name.split(" ")[0]}?
            </button>

            {/* Quick action buttons */}
            <div className="flex items-center gap-1 mt-2">
              <button
                onClick={() => setDialogOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Photo</span>
              </button>
              <button
                onClick={() => setDialogOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-yellow-500 hover:bg-yellow-500/10 transition-colors"
              >
                <Smile className="w-3.5 h-3.5" />
                <span>Feeling</span>
              </button>
              <button
                onClick={() => setDialogOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-green-500 hover:bg-green-500/10 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Location</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <CreatePostDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}