"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, Loader2, X } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

interface CoverUploadProps {
  currentUrl?: string | null;
  onUploadComplete: (url: string) => void;
  onRemove?: () => void;
  disabled?: boolean;
}

export function CoverUpload({
  currentUrl,
  onUploadComplete,
  onRemove,
  disabled = false,
}: CoverUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { startUpload } = useUploadThing("coverImage", {
    onUploadComplete: (res) => {
      if (res?.[0]) {
        onUploadComplete(res[0].url);
        setPreviewUrl(null);
      }
      setIsUploading(false);
    },
    onUploadError: (err) => {
      toast({
        title: "Cover upload failed",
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

    if (file.size > 4 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Cover image must be under 4MB.",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);

    setIsUploading(true);
    await startUpload([file]);
  };

  const displayUrl = previewUrl ?? currentUrl;

  return (
    <div className="relative h-36 w-full rounded-xl overflow-hidden bg-gradient-to-br from-brand-500/20 to-purple-600/10 group">
      {/* Cover image */}
      {displayUrl && (
        <Image
          src={displayUrl}
          alt="Cover"
          fill
          className="object-cover"
          sizes="100vw"
        />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center gap-3">
        {/* Upload button */}
        {!disabled && (
          <label className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80 transition-colors">
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleChange}
              className="hidden"
              disabled={disabled || isUploading}
            />
          </label>
        )}

        {/* Remove button */}
        {displayUrl && onRemove && !isUploading && (
          <button
            type="button"
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100 transition-opacity w-9 h-9 rounded-xl bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-destructive transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Upload progress overlay */}
      {isUploading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-6 h-6 text-white animate-spin mx-auto mb-2" />
            <p className="text-white text-xs">Uploading…</p>
          </div>
        </div>
      )}
    </div>
  );
}