import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/constants";

export function useNotificationCount() {
  return useQuery({
    queryKey: QUERY_KEYS.notificationsCount,
    queryFn: async () => {
      const res = await fetch("/api/notifications/count");
      if (!res.ok) throw new Error("Failed to fetch notification count");
      const json = await res.json();
      return json.count as number;
    },
    refetchInterval: 30_000, // Poll every 30s
    staleTime: 15_000,
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.setQueryData(QUERY_KEYS.notificationsCount, 0);
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.notifications,
      });
    },
  });
}