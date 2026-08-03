'use client';

import type { Table } from '@tanstack/react-table';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

import { Button } from '../button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../select';

export interface DataTablePaginationProps<TData> {
  /**
   * The TanStack React Table instance.
   */
  table: Table<TData>;

  /**
   * Available page size options.
   *
   * @default [10, 20, 50]
   *
   * @example
   * ```tsx
   * pageSizeOptions={[25, 50, 100]}
   * ```
   */
  pageSizeOptions?: number[];

  /**
   * Whether to display the selected row count.
   *
   * @default true
   */
  showSelectedCount?: boolean;

  /**
   * Optional label describing the rows.
   *
   * Used in the selected count text.
   *
   * @default "row"
   *
   * @example
   * ```tsx
   * rowLabelSingular="invoice"
   * ```
   */
  rowLabelSingular?: string;

  /**
   * Optional label describing the rows.
   *
   * Used in the selected count text.
   *
   * @default "row"
   *
   * @example
   * ```tsx
   * rowLabelPlural="invoices"
   * ```
   */
  rowLabelPlural?: string;
}

/**
 * Displays pagination controls for a TanStack React Table.
 *
 * Includes:
 * - Selected row count
 * - Rows per page selector
 * - Current page indicator
 * - First, Previous, Next, and Last page navigation
 *
 * @example
 * ```tsx
 * <DataTablePagination table={table} />
 * ```
 *
 * @example
 * ```tsx
 * <DataTablePagination
 *   table={table}
 *   pageSizeOptions={[25, 50, 100]}
 *   rowLabel="invoice"
 * />
 * ```
 */
export function DataTablePagination<TData>({
  table,
  pageSizeOptions = [10, 20, 50],
  showSelectedCount = true,
  rowLabelSingular = 'row',
  rowLabelPlural = 'rows',
}: DataTablePaginationProps<TData>) {
  const {
    pagination: { pageIndex, pageSize },
  } = table.getState();

  const selectedRows = table.getFilteredSelectedRowModel().rows.length;
  const totalRows = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(table.getPageCount(), 1);

  return (
    <div className="flex shrink-0 items-center justify-between gap-4 py-4">
      <div>
        {showSelectedCount && (
          <p className="text-muted-foreground text-sm">
            {selectedRows} of {totalRows} {totalRows === 1 ? rowLabelSingular : rowLabelPlural}{' '}
            selected
          </p>
        )}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <p className="text-muted-foreground text-sm">Rows per page</p>

          <Select value={`${pageSize}`} onValueChange={(value) => table.setPageSize(Number(value))}>
            <SelectTrigger className="h-8 w-16">
              <SelectValue />
            </SelectTrigger>

            <SelectContent side="top">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-muted-foreground text-sm">
          Page {pageIndex + 1} of {pageCount}
        </p>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => table.setPageIndex(pageCount - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
