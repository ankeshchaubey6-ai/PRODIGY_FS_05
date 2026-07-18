"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Camera, Loader2 } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { toast } from "@/components/ui/use-toast";
import { cn, getInitials } from "@/lib/utils";

interface AvatarUploadProps {
  currentUrl?: string | null;
  name: string;
  onUploadComplete: (url: string) => void;
  size?: "md" | "lg" | "xl";
  disabled?: boolean;
}

const SIZE_MAP = {
  md: "w-16 h-16",
  lg: "w-20 h-20",
  xl: "w-28 h-28 text-2xl",
};

export function AvatarUpload({
  currentUrl,
  name,
  onUploadComplete,
  size = "lg",
  disabled = false,
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("profileAvatar", {
    onUploadComplete: (res) => {
      if (res?.[0]) {
        onUploadComplete(res[0].url);
        setPreviewUrl(null);
      }
      setIsUploading(false);
    },
    onUploadError: (err) => {
      toast({
        title: "Upload failed",
        description: err.message,
        variant: "destructive",
      });
      setPreviewUrl(null);
      setIsUploading(false);
    },
  });

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Avatar must be under 2MB.",
        variant: "destructive",
      });
      return;
    }

    // Show local preview immediately
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);

    setIsUploading(true);
    await startUpload([file]);
  };

  const displayUrl = previewUrl ?? currentUrl;
  const initials = getInitials(name);

  return (
    <div className="relative inline-block group">
      {/* Avatar display */}
      <div
        className={cn(
          "relative rounded-full overflow-hidden bg-muted flex items-center justify-center ring-4 ring-background",
          SIZE_MAP[size]
        )}
      >
        {displayUrl ? (
          <Image
            src={displayUrl}
            alt={name}
            fill
            className="object-cover"
            sizes="112px"
          />
        ) : (
          <span className="font-bold text-muted-foreground text-lg">
            {initials}
          </span>
        )}

        {/* Upload overlay */}
        {!disabled && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center"
          >
            {isUploading ? (
              <Loader2 className="w-5 h-5 text-white animate-spin opacity-0 group-hover:opacity-100 transition-opacity" />
            ) : (
              <Camera className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {/* Upload indicator dot */}
      {isUploading && (
        <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center ring-2 ring-background">
          <Loader2 className="w-3 h-3 text-white animate-spin" />
        </div>
      )}
    </div>
  );
}