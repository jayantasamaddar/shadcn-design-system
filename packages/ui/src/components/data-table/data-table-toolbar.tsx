import { X } from 'lucide-react';

import { Button } from '../button';

export interface DataTableToolbarProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
  showReset?: boolean;
  onReset?: () => void;
}

export function DataTableToolbar({
  left,
  right,
  showReset = false,
  onReset,
}: DataTableToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {left}

        {showReset && (
          <Button variant="ghost" size="sm" className="h-8 px-2" onClick={onReset}>
            Reset
            <X className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">{right}</div>
    </div>
  );
}
