"use client";

import { Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RecentSearchesProps {
  searches: string[];
  onSelect: (term: string) => void;
  onRemove: (term: string) => void;
  onClearAll: () => void;
}

export function RecentSearches({
  searches,
  onSelect,
  onRemove,
  onClearAll,
}: RecentSearchesProps) {
  return (
    <div className="py-2">
      <div className="flex items-center justify-between px-4 py-2">
        <p className="text-sm font-semibold text-foreground">
          Recent searches
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          className="text-xs text-primary hover:text-primary/80 h-auto py-1 px-2"
        >
          Clear all
        </Button>
      </div>

      <div>
        {searches.map((term) => (
          <div
            key={term}
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent/40 transition-colors group"
          >
            <button
              className="flex items-center gap-3 flex-1 text-left"
              onClick={() => onSelect(term)}
            >
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="text-sm text-foreground truncate">{term}</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(term);
              }}
              className="w-7 h-7 rounded-full hover:bg-muted flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shrink-0"
            >
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}