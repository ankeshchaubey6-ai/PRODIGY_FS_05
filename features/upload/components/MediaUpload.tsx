"use client";

import { useState, useCallback, useRef, type ChangeEvent, type DragEvent } from "react";
import { ImagePreview } from "@/features/upload/components/ImagePreview";
import { useUploadThing } from "@/lib/uploadthing";
import { toast } from "@/components/ui/use-toast";
import { cn, bytesToMB } from "@/lib/utils";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { ImagePlus, Loader2, AlertCircle } from "lucide-react";

export interface UploadedMedia {
  url: string;
  type: "IMAGE" | "VIDEO";
  file?: File;
}

interface MediaUploadProps {
  value: UploadedMedia[];
  onChange: (media: UploadedMedia[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

export function MediaUpload({
  value,
  onChange,
  maxFiles = 4,
  disabled = false,
}: MediaUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("postImage", {
    onUploadProgress: (progress) => setUploadProgress(progress),
    onClientUploadComplete: (res) => {
      if (res) {
        const newMedia: UploadedMedia[] = res.map((item) => ({
          url: item.url,
          type: "IMAGE",
        }));
        onChange([...value, ...newMedia]);
      }
      setIsUploading(false);
      setUploadProgress(0);
    },
    onUploadError: (err) => {
      toast({
        title: "Upload failed",
        description: err.message,
        variant: "destructive",
      });
      setIsUploading(false);
      setUploadProgress(0);
    },
  });

  const validateFiles = useCallback(
    (files: File[]): { valid: File[]; errors: string[] } => {
      const validationErrors: string[] = [];
      const validFiles: File[] = [];
      const remaining = maxFiles - value.length;

      let filesToValidate = files;
      if (filesToValidate.length > remaining) {
        validationErrors.push(`You can only add ${remaining} more file(s).`);
        filesToValidate = filesToValidate.slice(0, remaining);
      }

      for (const file of filesToValidate) {
        const isImage = UPLOAD_LIMITS.acceptedImageTypes.includes(file.type as never);
        const isVideo = UPLOAD_LIMITS.acceptedVideoTypes.includes(file.type as never);

        if (!isImage && !isVideo) {
          validationErrors.push(`${file.name}: unsupported file type.`);
          continue;
        }

        const maxSize = isVideo ? UPLOAD_LIMITS.maxVideoSize : UPLOAD_LIMITS.maxImageSize;
        if (file.size > maxSize) {
          validationErrors.push(
            `${file.name}: exceeds ${bytesToMB(maxSize).toFixed(0)}MB limit.`
          );
          continue;
        }

        validFiles.push(file);
      }

      return { valid: validFiles, errors: validationErrors };
    },
    [value.length, maxFiles]
  );

  const handleFiles = useCallback(
    async (files: File[]) => {
      setErrors([]);
      const { valid, errors: validationErrors } = validateFiles(files);

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
      }

      if (valid.length === 0) return;

      setIsUploading(true);
      await startUpload(valid);
    },
    [validateFiles, startUpload]
  );

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      await handleFiles(Array.from(event.target.files));
      event.target.value = "";
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled || isUploading || value.length >= maxFiles) return;
    setIsDragActive(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);

    if (disabled || isUploading || value.length >= maxFiles) return;
    if (event.dataTransfer.files.length > 0) {
      await handleFiles(Array.from(event.dataTransfer.files));
    }
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const canAddMore = value.length < maxFiles && !isUploading;

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <div
          className={cn(
            "grid gap-2",
            value.length === 1 && "grid-cols-1",
            value.length === 2 && "grid-cols-2",
            value.length >= 3 && "grid-cols-2"
          )}
        >
          {value.map((media, index) => (
            <ImagePreview
              key={index}
              url={media.url}
              type={media.type}
              onRemove={() => handleRemove(index)}
              className={cn(value.length === 3 && index === 0 && "row-span-2")}
            />
          ))}
        </div>
      )}

      {canAddMore && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer",
            isDragActive
              ? "border-primary bg-primary/5 scale-[0.99]"
              : "border-border hover:border-primary/50 hover:bg-muted/30",
            (disabled || isUploading) &&
              "opacity-50 cursor-not-allowed pointer-events-none"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            multiple
            accept={[
              ...UPLOAD_LIMITS.acceptedImageTypes,
              ...UPLOAD_LIMITS.acceptedVideoTypes,
            ].join(",")}
            onChange={handleInputChange}
          />

          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Uploading... {uploadProgress}%
              </p>
              <div className="w-32 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <ImagePlus className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {isDragActive
                    ? "Drop files here"
                    : "Drag & drop or click to upload"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Images up to 4MB · Videos up to 64MB ·{" "}
                  {maxFiles - value.length} slot
                  {maxFiles - value.length !== 1 ? "s" : ""} remaining
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {errors.length > 0 && (
        <div className="space-y-1">
          {errors.map((error, index) => (
            <div
              key={index}
              className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              {error}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
