import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

// Holds everything the browser loaded from the server. Nothing loads through it while Next.js
// renders on the server, so visitors never share data. Every failure is logged here, so pages
// only show a message.
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => console.error(`Failed to load ${query.queryKey[0]}: ${error.message}`),
  }),
  mutationCache: new MutationCache({
    onError: (error) => console.error(`Failed to save: ${error.message}`),
  }),
  defaultOptions: {
    // Opening a page or coming back to the tab loads its data again (React Query's default), so a
    // booking made on the website meanwhile shows in the admin. "always" also tries while offline,
    // so the user sees an error instead of endless loading
    queries: { retry: 1, networkMode: "always" },
    mutations: { networkMode: "always" },
  },
});
