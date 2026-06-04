"use client";

import * as React from "react";
import {
  Button,
  Calendar,
  FieldGroup,
  Field,
  FieldLabel,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from ".";
import { format } from "date-fns";
import { ChevronDownIcon } from "lucide-react";

export type DatePickerProps = React.ComponentProps<typeof Calendar> & {
  selected?: Date;
  onSelect?(v?: Date | string): void;
};

export function SingleDatePicker({
  selected,
  onSelect,
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  disabled = {
    after: new Date(),
  },
  ...props
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(selected);

  /** Handle input changes */
  const handleSelect = React.useCallback((v: Date | undefined) => {
    setDate(v);
    onSelect?.(v);
    setOpen(false);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!date}
          className="data-[empty=true]:text-muted-foreground w-53 justify-between text-left font-normal"
        >
          {date ? format(date, "PPP") : <span>Pick a date</span>}
          <ChevronDownIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          defaultMonth={date}
          selected={date}
          disabled={disabled}
          onSelect={handleSelect}
          pagedNavigation
          captionLayout="dropdown"
        />
      </PopoverContent>
    </Popover>
  );
}

export type DateTimePicker = React.ComponentProps<typeof Calendar> & {
  selected?: Date;
  onSelect?(v?: Date | string): void;
};

export function DateTimePicker({
  selected,
  onSelect,
  disabled = {
    after: new Date(),
  },
}: DateTimePicker) {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(selected);

  /** Handle input changes */
  const handleSelect = React.useCallback((v: Date | undefined) => {
    setDate(v);
    onSelect?.(v);
    setOpen(false);
  }, []);

  return (
    <FieldGroup className="mx-auto max-w-xs flex-row">
      <Field>
        <FieldLabel htmlFor="date-picker-optional">Date</FieldLabel>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker-optional"
              className="w-32 justify-between font-normal"
            >
              {date ? format(date, "PPP") : "Select date"}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              defaultMonth={date}
              disabled={disabled}
              onSelect={handleSelect}
              pagedNavigation
              captionLayout="dropdown"
            />
          </PopoverContent>
        </Popover>
      </Field>
      <Field className="w-32">
        <FieldLabel htmlFor="time-picker-optional">Time</FieldLabel>
        <Input
          type="time"
          id="time-picker-optional"
          step="1"
          defaultValue="10:30:00"
          className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>
    </FieldGroup>
  );
}
