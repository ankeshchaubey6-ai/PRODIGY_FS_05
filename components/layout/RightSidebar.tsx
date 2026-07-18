import Link from "next/link";
import { TrendingUp, Hash } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ROUTES } from "@/lib/constants";
import { formatCount } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { FollowButtonWrapper } from "@/features/follows/components/FollowButtonWrapper";
import type { User } from "@prisma/client";

interface RightSidebarProps {
  currentUser: User;
  suggestedUsers: (User & {
    _count: {
      recvFollows: number;
      posts: number;
    };
  })[];
}

async function getTrendingHashtags() {
  return prisma.hashtag.findMany({
    include: {
      _count: { select: { posts: true } },
    },
    orderBy: {
      posts: { _count: "desc" },
    },
    take: 5,
  });
}

export async function RightSidebar({
  currentUser,
  suggestedUsers,
}: RightSidebarProps) {
  const trendingHashtags = await getTrendingHashtags();

  return (
    <aside className="hidden lg:block w-72 xl:w-80 shrink-0 h-screen sticky top-0 py-4 pl-4 overflow-y-auto scrollbar-hide">
      <ScrollArea className="h-full">
        <div className="space-y-5 pr-1">
          <SearchBar />

          {trendingHashtags.length > 0 && (
            <TrendingHashtagsCard hashtags={trendingHashtags} />
          )}

          {suggestedUsers.length > 0 && (
            <SuggestedUsersCard
              users={suggestedUsers}
              currentUserId={currentUser.id}
            />
          )}

          <FooterLinks />
        </div>
      </ScrollArea>
    </aside>
  );
}

function SearchBar() {
  return (
    <Link
      href={ROUTES.search}
      className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl bg-muted/60 border border-border text-muted-foreground text-sm hover:border-primary/40 hover:bg-muted transition-colors group"
    >
      <svg
        className="w-4 h-4 shrink-0 group-hover:text-primary transition-colors"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <span className="group-hover:text-foreground transition-colors">
        Search SMP...
      </span>
    </Link>
  );
}

function TrendingHashtagsCard({
  hashtags,
}: {
  hashtags: { id: string; name: string; _count: { posts: number } }[];
}) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm text-foreground">
          Trending topics
        </h3>
      </div>
      <div className="divide-y divide-border">
        {hashtags.map((hashtag, index) => (
          <Link
            key={hashtag.id}
            href={`${ROUTES.search}?q=%23${hashtag.name}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-accent transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs text-muted-foreground font-mono w-4 shrink-0">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                  #{hashtag.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatCount(hashtag._count.posts)} posts
                </p>
              </div>
            </div>
            <Hash className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
          </Link>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-border">
        <Link
          href={ROUTES.explore}
          className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          Show more &rarr;
        </Link>
      </div>
    </div>
  );
}

function SuggestedUsersCard({
  users,
  currentUserId,
}: {
  users: (User & { _count: { recvFollows: number; posts: number } })[];
  currentUserId: string;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-sm text-foreground">
          Who to follow
        </h3>
      </div>
      <div className="divide-y divide-border">
        {users.map((user) => (
          <div key={user.id} className="flex items-center gap-3 px-4 py-3">
            <Link href={ROUTES.profile(user.username)} className="shrink-0">
              <UserAvatar user={user} size="sm" showVerified />
            </Link>
            <div className="flex-1 min-w-0">
              <Link href={ROUTES.profile(user.username)} className="group">
                <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                  {user.name}
                </p>
              </Link>
              <p className="text-xs text-muted-foreground truncate">
                @{user.username}
              </p>
            </div>
            <FollowButtonWrapper
              targetUserId={user.id}
              currentUserId={currentUserId}
              size="sm"
            />
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-border">
        <Link
          href={ROUTES.explore}
          className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
        >
          Show more &rarr;
        </Link>
      </div>
    </div>
  );
}

function FooterLinks() {
  const links = [
    "About",
    "Help",
    "Privacy",
    "Terms",
    "Cookies",
    "Accessibility",
    "Ads info",
  ];

  return (
    <div className="px-1">
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-3">
        {links.map((link) => (
          <a
            key={link}
            href="#"
            className="text-xs text-muted-foreground hover:text-foreground hover:underline transition-colors"
          >
            {link}
          </a>
        ))}
      </div>
      <p className="text-xs text-muted-foreground/50">
        (c) {new Date().getFullYear()} SMP
      </p>
    </div>
  );
}
