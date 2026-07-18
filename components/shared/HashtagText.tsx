"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/constants";

interface HashtagTextProps {
  content: string;
  className?: string;
}

export function HashtagText({ content, className }: HashtagTextProps) {
  const parts = content.split(/(#\w+|@\w+)/g);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith("#")) {
          return (
            <Link
              key={i}
              href={`${ROUTES.search}?q=${encodeURIComponent(part)}&type=posts`}
              className="text-primary hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </Link>
          );
        }
        if (part.startsWith("@")) {
          const username = part.slice(1);
          return (
            <Link
              key={i}
              href={ROUTES.profile(username)}
              className="text-primary hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </Link>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}