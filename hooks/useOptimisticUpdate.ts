import { useState, useCallback } from "react";

interface UseOptimisticUpdateOptions<T> {
  onSuccess?: (result: T) => void;
  onError?: (error: Error) => void;
}

export function useOptimisticUpdate<T, A = void>(
  action: (args: A) => Promise<T>,
  options: UseOptimisticUpdateOptions<T> = {}
) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (args: A) => {
      setIsPending(true);
      setError(null);
      try {
        const result = await action(args);
        options.onSuccess?.(result);
        return result;
      } catch (err) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        options.onError?.(e);
        throw e;
      } finally {
        setIsPending(false);
      }
    },
    [action, options]
  );

  return { execute, isPending, error };
}