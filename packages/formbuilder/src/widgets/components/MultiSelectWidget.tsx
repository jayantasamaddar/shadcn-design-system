import { useCallback } from "react";

import {
  MultiSelect,
  MultiSelectProps,
  type MultiSelectGroup,
  type MultiSelectOption,
} from "@workspace/ui";

import { WidgetComponent } from "../types";

export interface MultiSelectWidgetProps {
  /** Variant of the selected options displayed */
  variant?: MultiSelectProps["variant"];
  /** An array of option objects or groups to be displayed in the multi-select component. */
  options: MultiSelectOption[] | MultiSelectGroup[];
  /** Callback function triggered when the selected values change. Receives an array of the new selected values. */
  onValueChange?: (v: string[]) => void;
  /** Placeholder text to be displayed when no values are selected. Optional, defaults to "Select options". */
  placeholder?: string;
  /** The default selected values when the component mounts. */
  defaultValue?: string[];
  /** If true, shows search functionality in the popover. If false, hides the search input completely. Optional, defaults to true. */
  searchable?: boolean;
  /** If true, disables the select all functionality. Optional, defaults to false. */
  hideSelectAll?: boolean;
}

/** A multi-select widget that allows selecting multiple values to a list. */
export const MultiSelectWidget: WidgetComponent<
  "array",
  MultiSelectWidgetProps
> = ({ field: f, controlProps: c, widgetProps }) => {
  /** Handle value change */
  const handleValueChange = useCallback(
    (v: string[]) => {
      (c.onChange as (v: string[]) => void)?.(v);
      widgetProps?.onValueChange?.(v);
    },
    [c.onChange, widgetProps],
  );

  if (!widgetProps) return;

  return (
    <MultiSelect
      name={f.name || c.name}
      options={widgetProps.options!}
      value={c.value}
      onValueChange={handleValueChange}
      onBlur={c.onBlur}
      placeholder={widgetProps.placeholder}
      defaultValue={widgetProps.defaultValue || []}
      searchable={widgetProps.searchable}
      hideSelectAll={widgetProps.hideSelectAll}
      variant={widgetProps.variant}
    />
  );
};
