"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Play, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

interface ImagePreviewProps {
  url: string;
  type: "IMAGE" | "VIDEO";
  onRemove?: () => void;
  className?: string;
  showZoom?: boolean;
}

export function ImagePreview({
  url,
  type,
  onRemove,
  className,
  showZoom = true,
}: ImagePreviewProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <div
        className={cn(
          "relative group rounded-xl overflow-hidden bg-muted aspect-square",
          className
        )}
      >
        {type === "VIDEO" ? (
          <video
            src={url}
            className="w-full h-full object-cover"
            muted
            preload="metadata"
          />
        ) : (
          <Image
            src={url}
            alt="Upload preview"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 300px"
          />
        )}

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center gap-2">
          {/* Zoom button */}
          {showZoom && type === "IMAGE" && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          )}

          {type === "VIDEO" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center">
                <Play className="w-5 h-5 text-white fill-white" />
              </div>
            </div>
          )}

          {/* Remove button */}
          {onRemove && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-destructive"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {showZoom && type === "IMAGE" && (
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-3xl p-1 bg-black/95 border-white/10 rounded-2xl">
            <div className="relative w-full aspect-auto max-h-[85vh]">
              <Image
                src={url}
                alt="Preview"
                width={1200}
                height={800}
                className="object-contain rounded-xl w-full h-full"
                style={{ maxHeight: "85vh" }}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}