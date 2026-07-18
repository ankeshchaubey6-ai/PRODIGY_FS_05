"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatDate, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { PostActions } from "@/features/posts/components/PostActions";
import { PostMenu } from "@/features/posts/components/PostMenu";
import { Pin, MapPin, Globe, Users, Lock } from "lucide-react";
import type { PostWithDetails } from "@/types";

interface PostCardProps {
  post: PostWithDetails;
  onDeleted?: (postId: string) => void;
  onUpdated?: (post: PostWithDetails) => void;
  showFullContent?: boolean;
}

const VISIBILITY_ICONS = {
  PUBLIC: Globe,
  FOLLOWERS: Users,
  PRIVATE: Lock,
};

export function PostCard({
  post,
  onDeleted,
  onUpdated,
  showFullContent = false,
}: PostCardProps) {
  const [isExpanded, setIsExpanded] = useState(showFullContent);
  const shouldTruncate = !showFullContent && post.content.length > 280;
  const displayContent =
    shouldTruncate && !isExpanded
      ? post.content.slice(0, 280) + "..."
      : post.content;

  const VisibilityIcon = VISIBILITY_ICONS[post.visibility] ?? Globe;

  return (
    <article className="px-4 py-4 hover:bg-accent/30 transition-colors">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="shrink-0">
          <Link href={ROUTES.profile(post.author.username)}>
            <UserAvatar user={post.author} size="md" showVerified />
          </Link>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
              <Link
                href={ROUTES.profile(post.author.username)}
                className="flex items-center gap-1 group"
              >
                <span className="font-semibold text-sm text-foreground hover:underline truncate">
                  {post.author.name}
                </span>
                {post.author.isVerified && (
                  <VerifiedBadge size="sm" />
                )}
              </Link>
              <span className="text-muted-foreground text-sm">
                @{post.author.username}
              </span>
              <span className="text-muted-foreground text-sm">·</span>
              <span className="text-muted-foreground text-sm shrink-0">
                {formatDate(post.createdAt)}
              </span>
              <VisibilityIcon className="w-3 h-3 text-muted-foreground/50 shrink-0" />
            </div>

            {/* Post menu + pin indicator */}
            <div className="flex items-center gap-1.5 shrink-0">
              {post.isPinned && (
                <Pin className="w-3.5 h-3.5 text-primary rotate-45" />
              )}
              <PostMenu
                post={post}
                onDeleted={onDeleted}
                onUpdated={onUpdated}
              />
            </div>
          </div>

          {/* Text content */}
          <div className="mb-3">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
              {renderContent(displayContent)}
            </p>
            {shouldTruncate && !isExpanded && (
              <button
                onClick={() => setIsExpanded(true)}
                className="text-primary text-sm hover:underline mt-1"
              >
                Show more
              </button>
            )}
          </div>

          {/* Location */}
          {post.location && (
            <div className="flex items-center gap-1 mb-2 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span>{post.location}</span>
            </div>
          )}

          {/* Media */}
          {post.media.length > 0 && (
            <div className="mb-3">
              <MediaGrid media={post.media} />
            </div>
          )}

          {/* Post actions */}
          <PostActions post={post} />
        </div>
      </div>
    </article>
  );
}

function renderContent(text: string) {
  const parts = text.split(/(#\w+|@\w+)/g);
  return parts.map((part, i) => {
    if (part.startsWith("#")) {
      return (
        <Link
          key={i}
          href={`/search?q=${encodeURIComponent(part)}`}
          className="text-primary hover:underline"
        >
          {part}
        </Link>
      );
    }
    if (part.startsWith("@")) {
      return (
        <Link
          key={i}
          href={`/profile/${part.slice(1)}`}
          className="text-primary hover:underline"
        >
          {part}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function MediaGrid({
  media,
}: {
  media: { id: string; url: string; type: string }[];
}) {
  const count = media.length;

  if (count === 1) {
    return (
      <div className="rounded-xl overflow-hidden border border-border">
        <div className="relative aspect-video w-full bg-muted">
          {media[0].type === "VIDEO" ? (
            <video
              src={media[0].url}
              controls
              className="w-full h-full object-cover"
            />
          ) : (
            <Image
              src={media[0].url}
              alt="Post media"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 600px"
            />
          )}
        </div>
      </div>
    );
  }

  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-1 rounded-xl overflow-hidden border border-border">
        {media.map((m) => (
          <div key={m.id} className="relative aspect-square bg-muted">
            <Image
              src={m.url}
              alt="Post media"
              fill
              className="object-cover"
              sizes="300px"
            />
          </div>
        ))}
      </div>
    );
  }

  if (count === 3) {
    return (
      <div className="grid grid-cols-2 gap-1 rounded-xl overflow-hidden border border-border">
        <div className="relative aspect-square bg-muted row-span-2">
          <Image
            src={media[0].url}
            alt="Post media"
            fill
            className="object-cover"
            sizes="300px"
          />
        </div>
        {media.slice(1).map((m) => (
          <div key={m.id} className="relative aspect-square bg-muted">
            <Image
              src={m.url}
              alt="Post media"
              fill
              className="object-cover"
              sizes="150px"
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl overflow-hidden border border-border">
      {media.slice(0, 4).map((m, i) => (
        <div key={m.id} className="relative aspect-square bg-muted">
          <Image
            src={m.url}
            alt="Post media"
            fill
            className="object-cover"
            sizes="150px"
          />
          {i === 3 && count > 4 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-bold text-xl">+{count - 4}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}