"use client";

import { useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search…",
  autoFocus = false,
  className,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={cn(
        "flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl bg-muted/60 border border-border hover:border-border/80 focus-within:border-primary/40 focus-within:bg-background transition-all",
        className
      )}
    >
      <Search className="w-4 h-4 text-muted-foreground shrink-0" />

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />

      {value && (
        <button
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="shrink-0 w-5 h-5 rounded-full bg-muted-foreground/30 flex items-center justify-center hover:bg-muted-foreground/50 transition-colors"
        >
          <X className="w-3 h-3 text-foreground" />
        </button>
      )}
    </div>
  );
}