"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { updateProfileSchema, type UpdateProfileSchema } from "@/schemas/profile.schema";
import { updateProfile } from "@/actions/profile.actions";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Camera, X } from "lucide-react";
import type { User } from "@prisma/client";

interface EditProfileDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProfileDialog({
  user,
  open,
  onOpenChange,
}: EditProfileDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
    reset,
  } = useForm<UpdateProfileSchema>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user.name,
      username: user.username,
      bio: user.bio ?? "",
      website: user.website ?? "",
      location: user.location ?? "",
      avatarUrl: user.avatarUrl ?? "",
      coverUrl: user.coverUrl ?? "",
    },
  });

  const watchedAvatar = watch("avatarUrl");
  const watchedName = watch("name");
  const bioValue = watch("bio") ?? "";

  const onSubmit = (data: UpdateProfileSchema) => {
    startTransition(async () => {
      try {
        await updateProfile(data);
        onOpenChange(false);
        router.refresh();
        toast({ title: "Profile updated!" });
      } catch (error) {
        toast({
          title: "Failed to update profile",
          description:
            error instanceof Error ? error.message : "Please try again.",
          variant: "destructive",
        });
      }
    });
  };

  const handleClose = () => {
    if (!isPending) {
      reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl">
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-bold">
              Edit profile
            </DialogTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleClose}
              disabled={isPending}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Cover image placeholder */}
          <div className="relative h-28 bg-gradient-to-br from-brand-500/20 to-purple-600/10 mx-0">
            {user.coverUrl && (
              <img
                src={user.coverUrl}
                alt="Cover"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <Camera className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="px-5 py-4 space-y-5">
            {/* Avatar preview */}
            <div className="flex items-end gap-3 -mt-10">
              <div className="ring-4 ring-background rounded-full">
                <UserAvatar
                  user={{
                    name: watchedName ?? user.name,
                    avatarUrl: watchedAvatar || user.avatarUrl,
                  }}
                  size="lg"
                />
              </div>
              <div className="pb-1">
                <p className="text-xs text-muted-foreground">
                  Update your photo via avatar URL below
                </p>
              </div>
            </div>

            {/* Form fields */}
            <div className="grid grid-cols-1 gap-4">
              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-medium">
                  Display name
                </Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="Your name"
                  className="h-10"
                />
                {errors.name && (
                  <p className="text-xs text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Username */}
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-xs font-medium">
                  Username
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    @
                  </span>
                  <Input
                    id="username"
                    {...register("username")}
                    placeholder="username"
                    className="h-10 pl-7"
                  />
                </div>
                {errors.username && (
                  <p className="text-xs text-destructive">
                    {errors.username.message}
                  </p>
                )}
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="bio" className="text-xs font-medium">
                    Bio
                  </Label>
                  <span
                    className={`text-xs ${
                      bioValue.length > 140
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {bioValue.length}/160
                  </span>
                </div>
                <Textarea
                  id="bio"
                  {...register("bio")}
                  placeholder="Tell the world about yourself"
                  className="resize-none h-20 text-sm"
                />
                {errors.bio && (
                  <p className="text-xs text-destructive">
                    {errors.bio.message}
                  </p>
                )}
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-xs font-medium">
                  Location
                </Label>
                <Input
                  id="location"
                  {...register("location")}
                  placeholder="City, Country"
                  className="h-10"
                />
                {errors.location && (
                  <p className="text-xs text-destructive">
                    {errors.location.message}
                  </p>
                )}
              </div>

              {/* Website */}
              <div className="space-y-1.5">
                <Label htmlFor="website" className="text-xs font-medium">
                  Website
                </Label>
                <Input
                  id="website"
                  {...register("website")}
                  placeholder="https://yourwebsite.com"
                  className="h-10"
                />
                {errors.website && (
                  <p className="text-xs text-destructive">
                    {errors.website.message}
                  </p>
                )}
              </div>

              {/* Avatar URL */}
              <div className="space-y-1.5">
                <Label htmlFor="avatarUrl" className="text-xs font-medium">
                  Avatar URL
                </Label>
                <Input
                  id="avatarUrl"
                  {...register("avatarUrl")}
                  placeholder="https://..."
                  className="h-10"
                />
                {errors.avatarUrl && (
                  <p className="text-xs text-destructive">
                    {errors.avatarUrl.message}
                  </p>
                )}
              </div>

              {/* Cover URL */}
              <div className="space-y-1.5">
                <Label htmlFor="coverUrl" className="text-xs font-medium">
                  Cover image URL
                </Label>
                <Input
                  id="coverUrl"
                  {...register("coverUrl")}
                  placeholder="https://..."
                  className="h-10"
                />
                {errors.coverUrl && (
                  <p className="text-xs text-destructive">
                    {errors.coverUrl.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-4 border-t border-border flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={isPending}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending || !isDirty}
              className="rounded-xl bg-brand-gradient text-white hover:opacity-90 min-w-[80px]"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Save"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}