"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  TABLE_PAGE_SIZE,
  TABLE_SCROLL_AFTER,
  getPageCount,
  slicePage,
} from "@/lib/table-pagination";

export function useTablePagination<T>(
  items: T[],
  pageSize = TABLE_PAGE_SIZE
) {
  const [page, setPage] = useState(1);
  const pageCount = getPageCount(items.length, pageSize);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  const sliced = useMemo(
    () => slicePage(items, page, pageSize),
    [items, page, pageSize]
  );

  const resetPage = useCallback(() => setPage(1), []);
  const nextPage = useCallback(
    () => setPage((current) => Math.min(pageCount, current + 1)),
    [pageCount]
  );
  const prevPage = useCallback(
    () => setPage((current) => Math.max(1, current - 1)),
    []
  );

  return {
    page: sliced.page,
    pageCount: sliced.pageCount,
    pageItems: sliced.items,
    startIndex: sliced.startIndex,
    endIndex: sliced.endIndex,
    totalItems: items.length,
    needsScroll: sliced.items.length > TABLE_SCROLL_AFTER,
    setPage,
    nextPage,
    prevPage,
    resetPage,
  };
}
