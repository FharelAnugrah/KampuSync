"use client";
import * as React from "react";
import { TablePagination } from "@/components/ui/table";

/**
 * Slices a client-side array into pages and clamps the active page when data shrinks.
 */
export function usePagination(items, pageSize = 10) {
  const [page, setPage] = React.useState(1);
  const totalCount = items.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const pagedItems = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  const resetPage = React.useCallback(() => setPage(1), []);
  const onPrev = React.useCallback(
    () => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1)),
    [totalPages]
  );
  const onNext = React.useCallback(
    () => setPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1)),
    [totalPages]
  );

  return {
    page: currentPage,
    totalPages,
    totalCount,
    pagedItems,
    setPage,
    resetPage,
    onPrev,
    onNext,
  };
}

export function PaginationControls({
  pagination,
  itemLabel = "data",
  disabled = false,
  className,
}) {
  if (pagination.totalCount === 0) return null;
  return (
    <TablePagination
      showingCount={pagination.pagedItems.length}
      totalCount={pagination.totalCount}
      itemLabel={itemLabel}
      page={pagination.page}
      totalPages={pagination.totalPages}
      disabled={disabled}
      onPrev={pagination.onPrev}
      onNext={pagination.onNext}
      className={className}
    />
  );
}
