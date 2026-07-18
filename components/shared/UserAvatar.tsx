import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { getInitials, cn } from "@/lib/utils";

interface UserAvatarProps {
  user: {
    name: string;
    avatarUrl?: string | null;
    username?: string;
    isVerified?: boolean;
  };
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showVerified?: boolean;
}

const sizeMap = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

export function UserAvatar({
  user,
  size = "md",
  className,
  showVerified = false,
}: UserAvatarProps) {
  return (
    <div className="relative inline-flex shrink-0">
      <Avatar className={cn(sizeMap[size], className)}>
        <AvatarImage
          src={user.avatarUrl ?? undefined}
          alt={user.name}
          className="object-cover"
        />
        <AvatarFallback className="bg-brand-gradient text-white font-semibold">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      {showVerified && user.isVerified && (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary ring-2 ring-background">
          <svg
            className="h-2 w-2 text-white"
            fill="currentColor"
            viewBox="0 0 12 12"
          >
            <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 00.28 7.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 2.28z" />
          </svg>
        </span>
      )}
    </div>
  );
}