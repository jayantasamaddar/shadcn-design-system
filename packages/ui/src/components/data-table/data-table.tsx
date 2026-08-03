'use client';

import { type ReactNode } from 'react';
import { flexRender, type ColumnDef, type Table as TanStackTable } from '@tanstack/react-table';

import { Skeleton } from '../skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../table';
import { cn } from '../../lib';

export interface DataTableProps<TData> {
  /**
   * TanStack React Table instance.
   */
  table: TanStackTable<TData>;

  /**
   * Column definitions.
   *
   * Used only to determine the colspan for the empty state.
   */
  columns: ColumnDef<TData, unknown>[];

  /**
   * Displays skeleton rows instead of table data.
   *
   * @default false
   */
  loading?: boolean;

  /**
   * Number of skeleton rows to render while loading.
   *
   * @default 10
   */
  skeletonRowCount?: number;

  /**
   * Custom skeleton row renderer.
   *
   * If omitted, a default skeleton row is rendered.
   *
   * @example
   * renderSkeletonRow={(index) => (
   *   <TableRow key={index}>
   *     <TableCell><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
   *     <TableCell><Skeleton className="h-4 w-40" /></TableCell>
   *     <TableCell><Skeleton className="h-4 w-24" /></TableCell>
   *   </TableRow>
   * )}
   */
  renderSkeletonRow?: (rowIndex: number) => React.ReactNode;

  /**
   * Content displayed when there are no rows.
   *
   * @default "No results."
   */
  emptyMessage?: ReactNode;

  /**
   * Additional classes applied to the scroll container.
   */
  className?: string;

  /**
   * Additional classes applied to the empty state cell.
   */
  emptyClassName?: string;

  /**
   * Whether the table header should remain visible while scrolling.
   *
   * @default true
   */
  stickyHeader?: boolean;
}

/**
 * Generic TanStack React Table renderer.
 *
 * Responsibilities:
 * - Scroll container
 * - Sticky header
 * - Header rendering
 * - Row rendering
 * - Empty state
 *
 * Does **not** manage table state, filtering, pagination, or toolbars.
 *
 * @example
 * ```tsx
 * <DataTable
 *   table={table}
 *   columns={columns}
 *   emptyMessage="No invoices found."
 * />
 * ```
 */
export function DataTable<TData>({
  table,
  columns,
  loading,
  emptyMessage = 'No results.',
  className,
  emptyClassName,
  stickyHeader = true,
  skeletonRowCount = 10,
  renderSkeletonRow,
}: DataTableProps<TData>) {
  return (
    <div className={cn('bg-card min-h-0 flex-1 overflow-y-auto rounded-lg border', className)}>
      <Table>
        <TableHeader className={cn(stickyHeader && 'sticky top-0 z-10')}>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  style={{
                    width: header.getSize() !== 150 ? header.getSize() : undefined,
                  }}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {loading && (
            <DataTableSkeleton
              columns={columns}
              rowCount={skeletonRowCount}
              renderRow={renderSkeletonRow}
            />
          )}

          {!loading && table.getRowModel().rows.length > 0 && <DataTableRows table={table} />}

          {!loading && table.getRowModel().rows.length === 0 && (
            <DataTableEmpty
              colSpan={columns.length}
              message={emptyMessage}
              className={emptyClassName}
            />
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function DataTableRows<TData>({ table }: { table: TanStackTable<TData> }) {
  return (
    <>
      {table.getRowModel().rows.map((row) => (
        <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
          {row.getVisibleCells().map((cell) => (
            <TableCell key={cell.id}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

interface DataTableSkeletonProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  rowCount: number;
  renderRow?: (rowIndex: number) => React.ReactNode;
}

function DataTableSkeleton<TData>({ columns, rowCount, renderRow }: DataTableSkeletonProps<TData>) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => {
        if (renderRow) {
          return renderRow(rowIndex);
        }

        return (
          <TableRow key={rowIndex}>
            {columns.map((_, columnIndex) => (
              <TableCell key={columnIndex}>
                <Skeleton className="h-4 w-full max-w-40" />
              </TableCell>
            ))}
          </TableRow>
        );
      })}
    </>
  );
}

function DataTableEmpty({
  colSpan,
  message,
  className,
}: {
  colSpan: number;
  message: ReactNode;
  className?: string;
}) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className={cn('text-muted-foreground h-32 text-center text-sm', className)}
      >
        {message}
      </TableCell>
    </TableRow>
  );
}
