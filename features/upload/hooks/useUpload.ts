import { useState, useCallback } from "react";
import { useUploadThing } from "@/lib/uploadthing";
import { toast } from "@/components/ui/use-toast";
import type { UploadedMedia } from "@/features/upload/components/MediaUpload";

interface UseUploadOptions {
  endpoint: "postImage" | "postVideo" | "profileAvatar" | "coverImage";
  onComplete?: (media: UploadedMedia[]) => void;
  maxFiles?: number;
}

export function useUpload({
  endpoint,
  onComplete,
  maxFiles = 4,
}: UseUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const { startUpload } = useUploadThing(endpoint, {
    onUploadProgress: (p) => setProgress(p),
    onClientUploadComplete: (res) => {
      if (res && onComplete) {
        const uploaded: UploadedMedia[] = res.map((r) => ({
          url: r.url,
          type:
            endpoint === "postVideo"
              ? ("VIDEO" as const)
              : ("IMAGE" as const),
        }));
        onComplete(uploaded);
      }
      setIsUploading(false);
      setProgress(0);
    },
    onUploadError: (err) => {
      toast({
        title: "Upload failed",
        description: err.message,
        variant: "destructive",
      });
      setIsUploading(false);
      setProgress(0);
    },
  });

  const upload = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setIsUploading(true);
      await startUpload(files);
    },
    [startUpload]
  );

  return { upload, isUploading, progress };
}