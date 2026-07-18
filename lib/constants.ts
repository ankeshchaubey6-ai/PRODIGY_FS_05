export const APP_NAME = "SMP";
export const APP_DESCRIPTION =
  "A modern social media platform to connect, share, and inspire.";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  feed: "/feed",
  explore: "/explore",
  notifications: "/notifications",
  search: "/search",
  bookmarks: "/bookmarks",
  profile: (username: string) => `/profile/${username}`,
  post: (postId: string) => `/post/${postId}`,
  adminDashboard: "/admin",
  adminUsers: "/admin/users",
  adminPosts: "/admin/posts",
  adminAnalytics: "/admin/analytics",
} as const;

export const API_ROUTES = {
  users: "/api/users",
  user: (id: string) => `/api/users/${id}`,
  posts: "/api/posts",
  post: (id: string) => `/api/posts/${id}`,
  postLike: (id: string) => `/api/posts/${id}/like`,
  postBookmark: (id: string) => `/api/posts/${id}/bookmark`,
  postComments: (id: string) => `/api/posts/${id}/comments`,
  commentReplies: (id: string) => `/api/comments/${id}/replies`,
  follows: "/api/follows",
  notifications: "/api/notifications",
  search: "/api/search",
  explore: "/api/explore",
  trending: "/api/trending",
  upload: "/api/upload",
  adminStats: "/api/admin/stats",
  adminReports: "/api/admin/reports",
} as const;

export const PAGINATION = {
  defaultPageSize: 10,
  feedPageSize: 10,
  commentsPageSize: 5,
  notificationsPageSize: 20,
  searchPageSize: 10,
  explorePageSize: 12,
} as const;

export const UPLOAD_LIMITS = {
  maxImageSize: 4 * 1024 * 1024, // 4MB
  maxVideoSize: 64 * 1024 * 1024, // 64MB
  maxImages: 4,
  acceptedImageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  acceptedVideoTypes: ["video/mp4", "video/webm", "video/quicktime"],
} as const;

export const POST_VISIBILITY = {
  PUBLIC: "PUBLIC",
  FOLLOWERS: "FOLLOWERS",
  PRIVATE: "PRIVATE",
} as const;

export const USER_ROLES = {
  USER: "USER",
  ADMIN: "ADMIN",
} as const;

export const NOTIFICATION_TYPES = {
  LIKE: "LIKE",
  COMMENT: "COMMENT",
  REPLY: "REPLY",
  FOLLOW: "FOLLOW",
  MENTION: "MENTION",
  SHARE: "SHARE",
  SYSTEM: "SYSTEM",
} as const;

export const REPORT_REASONS = [
  { value: "SPAM", label: "Spam" },
  { value: "HARASSMENT", label: "Harassment" },
  { value: "HATE_SPEECH", label: "Hate speech" },
  { value: "VIOLENCE", label: "Violence" },
  { value: "NUDITY", label: "Nudity" },
  { value: "MISINFORMATION", label: "Misinformation" },
  { value: "OTHER", label: "Other" },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: ROUTES.feed, icon: "Home" },
  { label: "Explore", href: ROUTES.explore, icon: "Compass" },
  { label: "Notifications", href: ROUTES.notifications, icon: "Bell" },
  { label: "Bookmarks", href: ROUTES.bookmarks, icon: "Bookmark" },
  { label: "Search", href: ROUTES.search, icon: "Search" },
] as const;

export const QUERY_KEYS = {
  feed: ["feed"],
  posts: ["posts"],
  post: (id: string) => ["post", id],
  userPosts: (userId: string) => ["user-posts", userId],
  profile: (username: string) => ["profile", username],
  comments: (postId: string) => ["comments", postId],
  replies: (commentId: string) => ["replies", commentId],
  notifications: ["notifications"],
  notificationsCount: ["notifications-count"],
  followers: (userId: string) => ["followers", userId],
  following: (userId: string) => ["following", userId],
  suggestedUsers: ["suggested-users"],
  search: (query: string) => ["search", query],
  explore: ["explore"],
  trending: ["trending"],
  bookmarks: ["bookmarks"],
} as const;