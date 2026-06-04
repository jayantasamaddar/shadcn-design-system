// SwitchWidget.tsx
import React from "react";

import { DateTimePicker } from "@workspace/ui";

import type { WidgetComponent } from "../types";

export interface SwitchWidgetProps {}

export const DateTimeWidget: WidgetComponent<"date", SwitchWidgetProps> = ({
  field: f,
  controlProps: p,
}) => {
  return (
    <DateTimePicker
      disabled={f.disabled}
      hidden={f.hidden}
      selected={p.value ? new Date(p.value) : undefined}
      onSelect={(state) => p.onChange(state)}
    />
  );
};
