// SwitchWidget.tsx
import React from "react";

import { Switch } from "@workspace/ui";

import type { WidgetComponent } from "../types";

export interface SwitchWidgetProps {}

export const SwitchWidget: WidgetComponent<"boolean", SwitchWidgetProps> = ({
  field: f,
  controlProps: p,
}) => {
  const markup = (
    <Switch
      name={p.name.toString()}
      disabled={f.disabled}
      hidden={f.hidden}
      checked={!!p.value}
      onCheckedChange={(state) => p.onChange(state)}
      onBlur={p.onBlur}
    />
  );
  return f.description ? (
    <div className="flex items-center gap-2">
      {markup}
      <p className="text-xs">{f.description}</p>
    </div>
  ) : (
    markup
  );
};
