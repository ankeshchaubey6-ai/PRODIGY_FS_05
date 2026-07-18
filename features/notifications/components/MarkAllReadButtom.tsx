"use client";

import { useTransition } from "react";
import { CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markAllNotificationsRead } from "@/actions/notification.actions";
import { toast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";

export function MarkAllReadButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleClick = () => {
    startTransition(async () => {
      try {
        await markAllNotificationsRead();
        // Dispatch event so NotificationList can update its local state
        window.dispatchEvent(new Event("notifications:mark-all-read"));
        router.refresh();
        toast({ title: "All notifications marked as read" });
      } catch {
        toast({
          title: "Failed to mark notifications as read",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleClick}
      disabled={isPending}
      className="text-primary hover:text-primary/80 hover:bg-primary/10 text-xs font-medium rounded-xl gap-1.5"
    >
      {isPending ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <CheckCheck className="w-3.5 h-3.5" />
      )}
      Mark all read
    </Button>
  );
}