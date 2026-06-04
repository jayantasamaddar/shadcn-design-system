"use client";

import * as React from "react";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

import { cn } from "../lib/utils";
import { Button } from "./button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { FormControl } from "./form";

export interface ComboboxItem {
  /** Unique value for each item */
  value: string;
  /** Display label for each item */
  label: string;
}

export interface ComboboxTriggerProps {
  /** State of the Combobox */
  open: boolean;
  /** Unique value for each item */
  value: string;
  /** A list of ComboboxItem */
  items: ComboboxItem[];
  /** The item  for a singular combobox item.
   *
   * Used in place for: `Select {singularItemLabel}` | `No {singularItemLabel} found!` | `Search {singularItemLabel}...`.
   */
  singularItemLabel: string;
  /** Placeholder for the trigger. Defaults to: `Select {singularItemLabel}` if not specified. */
  triggerPlaceholder?: string;
}

// TODO: Refactor this to be more generic and reusable as a ComboboxTrigger component that can be used in other places like the CommandPalette
export interface ComboboxRef {
  select: (value: string) => void;
  open: () => void;
  close: () => void;
}

export interface ComboboxProps {
  /** The item  for a singular combobox item.
   *
   * Used in place for: `Select {singularItemLabel}` | `No {singularItemLabel} found!` | `Search {singularItemLabel}...`.
   */
  singularItemLabel: string;
  /** Placeholder for the trigger. Defaults to: `Select {singularItemLabel}` if not specified. */
  triggerPlaceholder?: string;
  /** Placeholder for the combobox. Defaults to: `Search {singularItemLabel}...` if not specified. */
  placeholder?: string;
  /** List of Combobox Items */
  items: ComboboxItem[];
  /**
   * Optional callback to render a custom component for adding a new item.
   */
  addButton?: () => React.JSX.Element;
  /** Value when provided, allows external state to control the combobox */
  value?: string;
  /** Consume the current value of the combobox from outside it */
  onSelect?(value: string): void;
  /**
   * Optional callback to render a custom component when there are no items to display in the combobox. If not provided, the default `notFoundMessage` will be shown when there are no items.
   * This can be used to provide a more engaging user experience, such as suggesting actions to take when no results are found.
   * For example, you could render a button that allows users to add a new item if their search yields no results.
   */
  onEmptyItems?(): React.JSX.Element;
  /** Overrides the message displayed when the combobox search yields no results. Defaults to: `No {singularItemLabel} found!` */
  notFoundMessage?: string;
}

export function ComboBoxTrigger({
  withFormControl,
  children,
}: {
  withFormControl?: boolean;
  children: React.ReactNode;
}) {
  return (
    <PopoverTrigger asChild>
      {withFormControl ? <FormControl>{children}</FormControl> : children}
    </PopoverTrigger>
  );
}

/** A Combobox is an autocomplete input and command palette with a list of suggestions. */
const Combobox = React.forwardRef<ComboboxRef, ComboboxProps>(
  (
    {
      singularItemLabel,
      items,
      triggerPlaceholder,
      placeholder,
      notFoundMessage,
      addButton,
      onSelect,
      onEmptyItems,
      value,
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);

    const handleSelect = React.useCallback(
      (currentValue: string) => {
        const updatedvalue = currentValue === value ? "" : currentValue;
        onSelect?.(updatedvalue);
        setOpen(false);
      },
      [value, onSelect],
    );

    React.useImperativeHandle(ref, () => ({
      select: (newValue: string) => {
        onSelect?.(newValue);
        setOpen(false);
      },
      open: () => setOpen(true),
      close: () => setOpen(false),
    }));

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <ComboBoxTrigger withFormControl={Boolean(onSelect)}>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="min-w-80 max-w-96 justify-between"
          >
            {value && items.length > 0
              ? items.find((item) => item.value === value)?.label
              : triggerPlaceholder || `Select ${singularItemLabel}...`}
            <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </ComboBoxTrigger>
        <PopoverContent className="w-80 p-0">
          <Command>
            <CommandInput
              placeholder={placeholder || `Search ${singularItemLabel}...`}
            />
            <CommandList>
              <CommandEmpty className="flex flex-col items-center justify-center gap-4 py-6 text-center text-sm">
                {onEmptyItems
                  ? onEmptyItems()
                  : notFoundMessage || `No ${singularItemLabel} found`}
              </CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem key={item.value} onSelect={handleSelect}>
                    <CheckIcon
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === item.value ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {item.label}
                  </CommandItem>
                ))}
                {items.length > 0 && addButton?.()}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  },
);
Combobox.displayName = "Combobox"
export { Combobox }