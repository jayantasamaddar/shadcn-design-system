'use client';

import * as React from 'react';
import { Bookmark, BookmarkPlus, Check, Trash2 } from 'lucide-react';

import { Button } from '../button';
import { Input } from '../input';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';
import { Separator } from '../separator';

export interface SavedView {
  id: string;
  name: string;
  [x: string]: unknown;
}

export function SavedViewsMenu<T extends SavedView>({
  views,
  activeViewId,
  onApply,
  onSaveCurrent,
  onDelete,
}: {
  views: T[];
  activeViewId: string | null;
  onApply: (view: T) => void;
  onSaveCurrent: (name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [isNaming, setIsNaming] = React.useState(false);
  const [name, setName] = React.useState('');

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSaveCurrent(trimmed);
    setName('');
    setIsNaming(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setIsNaming(false);
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8">
          <Bookmark className="mr-2 h-4 w-4" />
          {activeViewId ? (views.find((v) => v.id === activeViewId)?.name ?? 'Views') : 'Views'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        <div className="flex flex-col gap-1">
          {views.length === 0 && (
            <p className="text-muted-foreground px-2 py-3 text-center text-sm">
              No saved views yet. Set up filters, then save them as a view.
            </p>
          )}
          {views.map((view) => (
            <div key={view.id} className="group flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onApply(view);
                  setOpen(false);
                }}
                className="hover:bg-accent flex flex-1 items-center justify-between rounded-md px-2 py-1.5 text-left text-sm"
              >
                <span className="truncate">{view.name}</span>
                {activeViewId === view.id && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100"
                onClick={() => onDelete(view.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>

        <Separator className="my-2" />

        {isNaming ? (
          <div className="flex items-center gap-1.5 px-1">
            <Input
              autoFocus
              placeholder="View name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') setIsNaming(false);
              }}
              className="h-8"
            />
            <Button size="sm" className="h-8" onClick={handleSave}>
              Save
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={() => setIsNaming(true)}
          >
            <BookmarkPlus className="mr-2 h-4 w-4" />
            Save current filters as view
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
