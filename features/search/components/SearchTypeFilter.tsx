"use client";

import { cn } from "@/lib/utils";
import { Users, FileText, Hash, Layers } from "lucide-react";
import type { SearchType } from "@/features/search/components/SearchPageClient";

const TABS = [
  { value: "all", label: "All", icon: Layers },
  { value: "users", label: "Users", icon: Users },
  { value: "posts", label: "Posts", icon: FileText },
  { value: "hashtags", label: "Tags", icon: Hash },
] as const;

interface SearchTypeFilterProps {
  active: SearchType;
  onChange: (type: SearchType) => void;
}

export function SearchTypeFilter({
  active,
  onChange,
}: SearchTypeFilterProps) {
  return (
    <div className="flex border-b border-border sticky top-[57px] md:top-[53px] z-20 bg-background/95 backdrop-blur-sm">
      {TABS.map(({ value, label, icon: Icon }) => {
        const isActive = active === value;
        return (
          <button
            key={value}
            onClick={() => onChange(value as SearchType)}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors",
              isActive
                ? "text-foreground border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground hover:bg-accent/50"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}