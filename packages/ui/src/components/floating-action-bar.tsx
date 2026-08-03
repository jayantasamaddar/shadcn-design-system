'use client';

import { type ReactNode } from 'react';
import { cn } from '../lib';

export interface FloatingActionBarProps {
  /**
   * Whether the action bar should be visible.
   *
   * When `false`, nothing is rendered.
   *
   * @default false
   */
  open?: boolean;

  /**
   * Content displayed inside the action bar.
   *
   * Typically buttons, badges, separators, and text.
   */
  children: ReactNode;

  /**
   * Additional classes applied to the floating container.
   */
  className?: string;

  /**
   * Additional classes applied to the inner content wrapper.
   */
  contentClassName?: string;
}

/**
 * Displays a floating action bar fixed to the bottom of the viewport.
 *
 * This component is presentation-only and does not impose any specific
 * actions or layout beyond providing a floating container.
 *
 * @example
 * ```tsx
 * <FloatingActionBar open={selectedCount > 0}>
 *   <span>{selectedCount} selected</span>
 *   <Separator orientation="vertical" className="h-5" />
 *   <Button>Delete</Button>
 *   <Button variant="outline">Export</Button>
 * </FloatingActionBar>
 * ```
 */
export function FloatingActionBar({
  open = false,
  children,
  className,
  contentClassName,
}: FloatingActionBarProps) {
  if (!open) return null;

  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-6',
        className,
      )}
    >
      <div
        className={cn(
          'bg-background pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-2.5 shadow-lg',
          contentClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}
