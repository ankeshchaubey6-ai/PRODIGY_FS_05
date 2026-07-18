import type {
  User,
  Post,
  Media,
  Comment,
  Reply,
  Like,
  Bookmark,
  Follow,
  Notification,
  Hashtag,
  Report,
  Role,
  Visibility,
  MediaType,
  NotificationType,
  ReportReason,
  ReportStatus,
} from "@prisma/client";

// Re-export Prisma types
export type {
  User,
  Post,
  Media,
  Comment,
  Reply,
  Like,
  Bookmark,
  Follow,
  Notification,
  Hashtag,
  Report,
  Role,
  Visibility,
  MediaType,
  NotificationType,
  ReportReason,
  ReportStatus,
};

// Extended types with relations
export type UserWithCounts = User & {
  _count: {
    posts: number;
    sentFollows: number;
    recvFollows: number;
  };
};

export type PostWithDetails = Post & {
  author: User;
  media: Media[];
  _count: {
    likes: number;
    comments: number;
    bookmarks: number;
  };
  isLiked?: boolean;
  isBookmarked?: boolean;
};

export type CommentWithDetails = Comment & {
  author: User;
  _count: {
    likes: number;
    replies: number;
  };
  isLiked?: boolean;
};

export type ReplyWithDetails = Reply & {
  author: User;
  _count: {
    likes: number;
  };
  isLiked?: boolean;
};



export type FollowWithUser = Follow & {
  follower?: User;
  following?: User;
};

// API response types
export type ApiResponse<T> = {
  data?: T;
  error?: string;
  message?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  nextCursor?: string | null;
  hasMore: boolean;
  total?: number;
};

// Form types
export type CreatePostInput = {
  content: string;
  visibility: Visibility;
  location?: string;
  mediaUrls?: { url: string; type: MediaType }[];
};

export type EditPostInput = {
  content?: string;
  visibility?: Visibility;
  location?: string;
};

export type CreateCommentInput = {
  content: string;
  postId: string;
};

export type CreateReplyInput = {
  content: string;
  commentId: string;
};

export type UpdateProfileInput = {
  name?: string;
  username?: string;
  bio?: string;
  website?: string;
  location?: string;
  avatarUrl?: string;
  coverUrl?: string;
};

// UI types
export type TabOption = {
  label: string;
  value: string;
  icon?: string;
};

export type NavLink = {
  label: string;
  href: string;
  icon: string;
};

export type SearchResult = {
  users: User[];
  posts: PostWithDetails[];
  hashtags: Hashtag[];
};

export type TrendingData = {
  hashtags: (Hashtag & { _count: { posts: number } })[];
  posts: PostWithDetails[];
};

export type AdminStats = {
  totalUsers: number;
  totalPosts: number;
  totalComments: number;
  totalLikes: number;
  newUsersToday: number;
  newPostsToday: number;
  pendingReports: number;
};

// Notification trigger user (partial)
export type NotificationTriggerUser = {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
  isVerified: boolean;
  clerkId: string;
};

// Override NotificationWithDetails to use partial trigger
export type NotificationWithDetails = Notification & {
  trigger?: NotificationTriggerUser | null;
  post?: Post | null;
};