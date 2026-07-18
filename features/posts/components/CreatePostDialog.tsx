"use client";

import { useState, useRef, useTransition } from "react";
import { useUser } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { MediaUpload, type UploadedMedia } from "@/features/upload/components/MediaUpload";
import {
  Globe,
  Users,
  Lock,
  X,
  Loader2,
  MapPin,
} from "lucide-react";
import { createPostSchema, type CreatePostSchema } from "@/schemas/post.schema";
import { createPost } from "@/actions/post.actions";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface CreatePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const VISIBILITY_OPTIONS = [
  { value: "PUBLIC", label: "Everyone", icon: Globe },
  { value: "FOLLOWERS", label: "Followers", icon: Users },
  { value: "PRIVATE", label: "Only me", icon: Lock },
] as const;

const MAX_CHARS = 2000;

export function CreatePostDialog({
  open,
  onOpenChange,
}: CreatePostDialogProps) {
  const { user: clerkUser } = useUser();
  const router = useRouter();
  const [media, setMedia] = useState<UploadedMedia[]>([]);
  const [showLocation, setShowLocation] = useState(false);
  const [visibility, setVisibility] =
    useState<"PUBLIC" | "FOLLOWERS" | "PRIVATE">("PUBLIC");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CreatePostSchema>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { content: "", visibility: "PUBLIC" },
  });

  const content = watch("content") ?? "";
  const charPercentage = content.length / MAX_CHARS;

  const onSubmit = async (data: CreatePostSchema) => {
    setIsSubmitting(true);
    try {
      await createPost({
        ...data,
        visibility,
        mediaUrls: media.map((m) => ({ url: m.url, type: m.type })),
      });
      reset();
      setMedia([]);
      setShowLocation(false);
      onOpenChange(false);
      router.refresh();
      toast({ title: "Post published!" });
    } catch (error) {
      toast({
        title: "Failed to post",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      setMedia([]);
      setShowLocation(false);
      onOpenChange(false);
    }
  };

  const VisibilityIcon =
    VISIBILITY_OPTIONS.find((o) => o.value === visibility)?.icon ?? Globe;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden rounded-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="px-5 pt-5 pb-0 shrink-0">
          <DialogTitle className="text-base font-semibold">
            Create post
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="px-5 py-4 flex-1 overflow-y-auto space-y-4">
            {/* Author row */}
            <div className="flex gap-3">
              <div className="shrink-0">
                {clerkUser && (
                  <UserAvatar
                    user={{
                      name:
                        clerkUser.fullName ??
                        clerkUser.username ??
                        "User",
                      avatarUrl: clerkUser.imageUrl,
                    }}
                    size="md"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-semibold text-foreground">
                    {clerkUser?.fullName ?? clerkUser?.username}
                  </span>

                  {/* Visibility selector */}
                  <div className="relative">
                    <select
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(
                          e.target.value as
                            | "PUBLIC"
                            | "FOLLOWERS"
                            | "PRIVATE"
                        )
                      }
                      className="appearance-none text-xs bg-secondary border border-border rounded-lg pl-6 pr-2 py-1 text-muted-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {VISIBILITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <VisibilityIcon className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                {/* Textarea */}
                <Textarea
                  {...register("content")}
                  placeholder="What's on your mind?"
                  className="border-0 p-0 focus-visible:ring-0 resize-none min-h-[100px] text-sm bg-transparent placeholder:text-muted-foreground/60"
                />
                {errors.content && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.content.message}
                  </p>
                )}
              </div>
            </div>

            {/* Location field */}
            {showLocation && (
              <div className="flex items-center gap-2 pl-13">
                <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  {...register("location")}
                  placeholder="Add location…"
                  className="flex-1 text-sm bg-transparent border-0 focus:outline-none text-foreground placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowLocation(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Media upload */}
            <MediaUpload
              value={media}
              onChange={setMedia}
              maxFiles={4}
              disabled={isSubmitting}
            />
          </div>

          {/* Divider */}
          <div className="border-t border-border shrink-0" />

          {/* Footer */}
          <div className="px-5 py-3 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowLocation((p) => !p)}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  showLocation
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
                title="Add location"
              >
                <MapPin className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {/* Character ring counter */}
              {content.length > 0 && (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      charPercentage >= 0.9
                        ? "text-destructive"
                        : charPercentage >= 0.75
                        ? "text-yellow-500"
                        : "text-muted-foreground"
                    )}
                  >
                    {MAX_CHARS - content.length}
                  </span>
                  <svg
                    className="w-6 h-6 -rotate-90"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="text-muted/30"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeDasharray={`${2 * Math.PI * 9}`}
                      strokeDashoffset={`${
                        2 *
                        Math.PI *
                        9 *
                        (1 - Math.min(charPercentage, 1))
                      }`}
                      strokeLinecap="round"
                      className={cn(
                        "transition-all",
                        charPercentage >= 0.9
                          ? "text-destructive"
                          : charPercentage >= 0.75
                          ? "text-yellow-500"
                          : "text-primary"
                      )}
                    />
                  </svg>
                </div>
              )}

              <Button
                type="submit"
                size="sm"
                disabled={
                  isSubmitting ||
                  !content.trim() ||
                  content.length > MAX_CHARS
                }
                className="rounded-xl bg-brand-gradient text-white hover:opacity-90 px-5"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Post"
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}