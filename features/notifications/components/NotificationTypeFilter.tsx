"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Heart,
  MessageCircle,
  UserPlus,
  AtSign,
  Share2,
  Bell,
  Reply,
} from "lucide-react";

const FILTERS = [
  { label: "All", value: "ALL", icon: Bell },
  { label: "Likes", value: "LIKE", icon: Heart },
  { label: "Comments", value: "COMMENT", icon: MessageCircle },
  { label: "Replies", value: "REPLY", icon: Reply },
  { label: "Follows", value: "FOLLOW", icon: UserPlus },
  { label: "Mentions", value: "MENTION", icon: AtSign },
] as const;

type FilterValue = (typeof FILTERS)[number]["value"];

interface NotificationTypeFilterProps {
  onFilterChange: (value: FilterValue) => void;
}

export function NotificationTypeFilter({
  onFilterChange,
}: NotificationTypeFilterProps) {
  const [active, setActive] = useState<FilterValue>("ALL");

  const handleChange = (value: FilterValue) => {
    setActive(value);
    onFilterChange(value);
  };

  return (
    <div className="flex items-center gap-1.5 px-4 py-3 overflow-x-auto scrollbar-hide border-b border-border">
      {FILTERS.map(({ label, value, icon: Icon }) => {
        const isActive = active === value;
        return (
          <button
            key={value}
            onClick={() => handleChange(value)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all shrink-0",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Icon className="w-3 h-3" />
            {label}
          </button>
        );
      })}
    </div>
  );
}