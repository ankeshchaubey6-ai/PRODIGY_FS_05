"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { ROUTES } from "@/lib/constants";
import type { User } from "@prisma/client";

interface MutualFollowersProps {
  userId: string;
  className?: string;
}

export function MutualFollowers({ userId, className }: MutualFollowersProps) {
  const [mutuals, setMutuals] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/users/${userId}/mutuals?limit=3`)
      .then((r) => r.json())
      .then((json) => setMutuals(json.data ?? []))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [userId]);

  if (isLoading || mutuals.length === 0) return null;

  return (
    <div className={`flex items-center gap-1.5 ${className ?? ""}`}>
      {/* Avatar stack */}
      <div className="flex -space-x-2">
        {mutuals.slice(0, 3).map((user) => (
          <Link
            key={user.id}
            href={ROUTES.profile(user.username)}
            className="ring-2 ring-background rounded-full"
          >
            <UserAvatar user={user} size="xs" />
          </Link>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Followed by{" "}
        <Link
          href={ROUTES.profile(mutuals[0].username)}
          className="font-medium text-foreground hover:underline"
        >
          {mutuals[0].name}
        </Link>
        {mutuals.length > 1 && (
          <> and {mutuals.length - 1} other{mutuals.length > 2 ? "s" : ""} you follow</>
        )}
      </p>
    </div>
  );
}