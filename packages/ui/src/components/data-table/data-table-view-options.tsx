'use client';

import type { Table } from '@tanstack/react-table';
import { SlidersHorizontal } from 'lucide-react';

import { Button } from '../button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../dropdown-menu';

/**
 * Props for {@link DataTableViewOptions}.
 */
export interface DataTableViewOptionsProps<TData> {
  /**
   * The TanStack React Table instance.
   */
  table: Table<TData>;

  /**
   * Optional display labels for table columns.
   *
   * Keys must match the column IDs (typically the `accessorKey` or explicit
   * `id` defined in your column definition).
   *
   * Any column not present in this map falls back to its column ID.
   *
   * @example
   * ```tsx
   * const columnLabels = {
   *   invoiceNumber: 'Invoice #',
   *   patientName: 'Patient',
   *   totalAmount: 'Total',
   *   balanceDue: 'Balance Due',
   * };
   *
   * <DataTableViewOptions
   *   table={table}
   *   columnLabels={columnLabels}
   * />
   * ```
   */
  columnLabels?: Record<string, string>;
}

export function DataTableViewOptions<TData>({
  table,
  columnLabels = {},
}: DataTableViewOptionsProps<TData>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8">
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {table
          .getAllColumns()
          .filter((column) => column.getCanHide())
          .map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              className="capitalize"
              checked={column.getIsVisible()}
              onCheckedChange={(value) => column.toggleVisibility(!!value)}
              onSelect={(event) => event.preventDefault()}
            >
              {columnLabels[column.id] ?? column.id}
            </DropdownMenuCheckboxItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
