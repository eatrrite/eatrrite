"use client";

import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// The `?id=` of the page address, and a setter that replaces it without scrolling.
function useQueryId(): [string | null, (next: string | null) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const setId = useCallback(
    (next: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next) params.set("id", next);
      else params.delete("id");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  return [id, setId];
}

/**
 * Row selection synced to `?id=`. Selecting a row updates the query string;
 * filters falling back to another row keep the URL aligned.
 */
export function useSelectedRow<T>(
  rows: T[],
  getId: (row: T) => string,
): [string | null, (id: string) => void, T | null] {
  const [queryId, setQueryId] = useQueryId();

  const resolvedId = useMemo(() => {
    if (rows.length === 0) return null;
    if (queryId && rows.some((row) => getId(row) === queryId)) return queryId;
    return getId(rows[0]);
  }, [rows, queryId, getId]);

  useEffect(() => {
    if (resolvedId === queryId) return;
    setQueryId(resolvedId);
  }, [resolvedId, queryId, setQueryId]);

  const select = useCallback(
    (id: string) => {
      setQueryId(id);
    },
    [setQueryId],
  );

  const selected = rows.find((row) => getId(row) === resolvedId) ?? null;

  return [resolvedId, select, selected];
}
