# TanStack React Query – hook-style usage

## Structure

- **`query-keys.ts`** – Single source of truth for all query keys. Use when creating hooks and when calling `queryClient.invalidateQueries()` or `setQueryData()`.
- **`auth.ts`** – Fetchers (plain async functions) + hooks (`useCurrentUser`, `useLoginMutation`). Add more files per domain (e.g. `contracts.ts`) as needed.

## Best practices

1. **One hook per resource or action** – e.g. `useCurrentUser()` for the current user, `useLoginMutation()` for login. Keeps components simple and logic reusable.

2. **Fetchers outside hooks** – Define `async function fetchX()` and use it in `queryFn` / `mutationFn`. Easier to test and reuse (e.g. in server actions or other hooks).

3. **Central query keys** – Always use `queryKeys` from `query-keys.ts`. Invalidate with `queryClient.invalidateQueries({ queryKey: queryKeys.auth.all })` so all auth-related data refreshes.

4. **Mutations update cache when possible** – In `onSuccess` of a mutation, call `queryClient.setQueryData(queryKeys.auth.currentUser(), data)` so the UI updates without a refetch (as in `useLoginMutation`).

5. **Typed options** – Use `UseQueryOptions` / `UseMutationOptions` when wrapping so callers can pass `onSuccess`, `retry`, `enabled`, etc., and still get type safety.

6. **`enabled` for conditional fetching** – Use `useQuery({ ..., enabled: !!userId })` so the query only runs when needed.

## Adding a new query

```ts
// In query-keys.ts: add key, e.g. contracts.detail(id)
// In contracts.ts (or new file):
export function useContract(id: string | null) {
  return useQuery({
    queryKey: queryKeys.contracts.detail(id!),
    queryFn: () => fetchContract(id!),
    enabled: !!id,
  });
}
```

## Adding a new mutation

```ts
export function useCreateContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createContractFetcher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all });
    },
  });
}
```
