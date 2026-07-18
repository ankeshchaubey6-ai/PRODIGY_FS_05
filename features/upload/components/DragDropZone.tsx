"use client";

import { useCallback, useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { Upload, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DragDropZoneProps {
  onFilesAccepted: (files: File[]) => void;
  accept?: Record<string, string[]>;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
  sublabel?: string;
  icon?: "upload" | "image";
}

function acceptedTypesToString(accept: Record<string, string[]>) {
  return Object.keys(accept).join(",");
}

export function DragDropZone({
  onFilesAccepted,
  accept = {
    "image/jpeg": [],
    "image/png": [],
    "image/webp": [],
  },
  maxFiles = 1,
  disabled = false,
  className,
  label = "Drag & drop or click to upload",
  sublabel = "PNG, JPG, WebP up to 4MB",
  icon = "upload",
}: DragDropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const onFilesSelected = useCallback(
    (files: File[]) => {
      if (files.length > 0) {
        onFilesAccepted(files.slice(0, maxFiles));
      }
    },
    [maxFiles, onFilesAccepted]
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      onFilesSelected(Array.from(event.target.files));
      event.target.value = "";
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);

    if (disabled) return;
    if (event.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(event.dataTransfer.files));
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
  };

  const Icon = icon === "image" ? ImagePlus : Upload;

  return (
    <div
      onClick={openFilePicker}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all",
        isDragActive
          ? "border-primary bg-primary/5 scale-[0.99]"
          : "border-border hover:border-primary/40 hover:bg-muted/20",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        multiple={maxFiles > 1}
        accept={acceptedTypesToString(accept)}
        onChange={handleChange}
      />
      <div
        className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
          isDragActive ? "bg-primary/10" : "bg-muted"
        )}
      >
        <Icon
          className={cn(
            "w-6 h-6 transition-colors",
            isDragActive ? "text-primary" : "text-muted-foreground"
          )}
        />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>
      </div>
    </div>
  );
}
