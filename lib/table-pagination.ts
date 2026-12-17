export const TABLE_PAGE_SIZE = 7;
export const RECORD_PAGE_OPTIONS = [5, 7, 10, 25] as const;
export type RecordPageOption = (typeof RECORD_PAGE_OPTIONS)[number];

/** Rows visible before the table body scrolls within a page. */
export const TABLE_SCROLL_AFTER = 5;

/** ~5 compact rows (rooms) before vertical scroll. */
export const TABLE_SCROLL_CONTAINER_CLASS =
  "max-h-[21.5rem] overflow-y-auto overscroll-contain";

/** ~5 taller rows (tenants / charges) before vertical scroll. */
export const TABLE_SCROLL_CONTAINER_TALL_CLASS =
  "max-h-[32rem] overflow-y-auto overscroll-contain";

export const TABLE_STICKY_HEADER_CLASS =
  "sticky top-0 z-10 [&_th]:bg-[#e7f0f6] [&_tr]:bg-[#e7f0f6] [&_tr]:hover:bg-[#e7f0f6]";

export function getPageCount(totalItems: number, pageSize = TABLE_PAGE_SIZE) {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

export function slicePage<T>(
  items: T[],
  page: number,
  pageSize = TABLE_PAGE_SIZE
) {
  const safePage = Math.min(Math.max(page, 1), getPageCount(items.length, pageSize));
  const start = (safePage - 1) * pageSize;
  return {
    page: safePage,
    pageCount: getPageCount(items.length, pageSize),
    startIndex: start,
    endIndex: Math.min(start + pageSize, items.length),
    items: items.slice(start, start + pageSize),
  };
}
