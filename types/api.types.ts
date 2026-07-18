export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE" | "PUT";

export type ApiError = {
  error: string;
  status: number;
};

export type PaginationParams = {
  cursor?: string;
  limit?: number;
  page?: number;
};

export type SortOrder = "asc" | "desc";

export type PostFilterParams = {
  authorId?: string;
  visibility?: string;
  hashtag?: string;
  cursor?: string;
  limit?: number;
};

export type UserFilterParams = {
  search?: string;
  role?: string;
  cursor?: string;
  limit?: number;
};

export type SearchParams = {
  q: string;
  type?: "users" | "posts" | "hashtags" | "all";
  cursor?: string;
  limit?: number;
};

export type NotificationFilterParams = {
  unreadOnly?: boolean;
  cursor?: string;
  limit?: number;
};