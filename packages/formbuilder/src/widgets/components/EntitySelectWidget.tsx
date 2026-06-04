// EntitySelect.tsx (generic widget)
import React from "react";
import { DotPaths, FieldDef } from "../../types";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui";

import type { WidgetComponent } from "../types";

export type EntityItemAttributes = Record<
  string,
  Omit<typeof SelectItem, "value" | "key" | "children" | "className">
>;

export interface EntitySelectWidgetProps<
  T extends Record<string, any> = Record<string, any>,
> {
  options: T[];
  /** Add disabled, readonly and other attributes to options */
  optionAttributes?: EntityItemAttributes;
  defaultValue?: string;
  valueKey: DotPaths<T> | ((item: T) => any);
  /** If data is currently being fetched */
  loading?: boolean;
  label?: (item: T) => string | React.ReactNode;
  /** A placeholder text to show when there are no items */
  placeholder?: string;
  /** optional: allow disabling dev-mode throws  */
  strict?: boolean;
}

export type EntitySelectProps<
  T extends Record<string, any> = Record<string, any>,
> = {
  field: FieldDef;
  controlProps: {
    name: string;
    value?: string;
    onChange: (v: string) => void;
    onBlur: () => void;
  };
  error?: string;
  widgetProps?: EntitySelectWidgetProps<T>;
};

// helper to capture the generic T when building widgetProps
export function entitySelectProps<T extends Record<string, any>>(
  p: EntitySelectWidgetProps<T>,
) {
  return p;
}

function toSafeString(v: any) {
  if (v === undefined || v === null) return "";
  if (typeof v === "object") {
    // objects -> JSON small fallback (you could choose a better serializer)
    try {
      return JSON.stringify(v);
    } catch {
      return String(v);
    }
  }
  return String(v);
}

function getValueFromValueKey<T extends Record<string, any>>(
  option: T,
  valueKey: DotPaths<T> | ((item: T) => DotPaths<T>),
) {
  if (typeof valueKey === "function") {
    try {
      return (valueKey as (item: T) => DotPaths<T>)(option);
    } catch (e) {
      if (e instanceof Error)
        // swallow / return undefined on failure
        return undefined;
    }
  }

  // valueKey is a dot-path string
  const parts = (valueKey as string).split(/\./);
  let currentValue: any = option;
  for (const part of parts) {
    // null means, cannot be traversed
    if (currentValue === null) return undefined;

    // support numeric indices for arrays: "items.0.id"
    if (Array.isArray(currentValue) && /^\d+$/.test(part)) {
      currentValue = currentValue[Number(part)];
    } else {
      currentValue = (currentValue as T)[part];
    }
  }
  return currentValue;
}

function EntitySelectInternal<T extends Record<string, any>>(
  props: EntitySelectProps<T>,
) {
  const { controlProps: p, field: f, widgetProps } = props;
  const opts = React.useMemo(
    () => widgetProps?.options ?? [],
    [widgetProps?.options],
  );
  const valueKey = widgetProps?.valueKey ?? ("id" as keyof T);
  const labelFn = widgetProps?.label;
  const strict = widgetProps?.strict ?? false;

  // memoize computed items (value + label) for perf
  const items = React.useMemo(() => {
    return opts.map((o) => {
      const raw = getValueFromValueKey(o, valueKey as DotPaths<T>);
      const val = toSafeString(raw);
      const displayLabel = labelFn ? labelFn(o) : val;
      return {
        val,
        label: displayLabel,
        original: o,
      };
    });
  }, [opts, valueKey, labelFn]);

  // optional dev-mode validation: if strict and any val === "", warn/throw
  React.useEffect(() => {
    if (!strict) return;
    for (const it of items) {
      if (it.val === "") {
        // throw in dev only
        if (process.env.NODE_ENV !== "production") {
          // this helps catch misconfigured valueKey early
          console.warn(
            `EntitySelect: valueKey "${String(valueKey)}" produced empty value for option:`,
            it.original,
          );
        }
      }
    }
  }, [items, strict, valueKey]);

  return (
    <Select
      name={p.name.toString()}
      disabled={f.disabled}
      onValueChange={(v) => p.onChange(v)}
      value={p.value || (widgetProps?.defaultValue ?? "")}
    >
      <SelectTrigger className="w-96" disabled={widgetProps?.loading}>
        <SelectValue
          placeholder={
            widgetProps?.loading
              ? "Loading..."
              : widgetProps?.placeholder || `Select ${f.label}...`
          }
        />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup onBlur={p.onBlur}>
          {/* <SelectLabel>{f.label}</SelectLabel> */}
          {items.map((item, i) => {
            const attributes = widgetProps?.optionAttributes?.[item.val] ?? {};
            return (
              <SelectItem
                key={`${item.val}-${i}`}
                value={item.val}
                {...attributes}
              >
                {item.label}
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );

  //   return (
  //     <div style={{ marginBottom: 12 }}>
  //       <label style={{ fontWeight: 600 }}>{field.label}</label>
  //       <select
  //         value={(controlProps.value as string) ?? ""}
  //         onChange={(e) => controlProps.onChange(e.target.value)}
  //         onBlur={controlProps.onBlur}
  //         disabled={!!field.disabled}
  //       >
  //         <option value="">{widgetProps?.placeholder ?? "Select…"}</option>
  //         {opts.map((o) => {
  //           const val = String(o[valueKey]);
  //           const label = widgetProps?.label ? widgetProps.label(o) : val;
  //           return (
  //             <option key={val} value={val}>
  //               {label}
  //             </option>
  //           );
  //         })}
  //       </select>
  //       {props.error && <div style={{ color: "crimson" }}>{props.error}</div>}
  //     </div>
  //   );
}

/** Adapter that fits WidgetComponent<"string", WidgetProps> signature */
export const EntitySelectWidget: WidgetComponent<
  "enum",
  EntitySelectWidgetProps
> = (p) => {
  // p is KindRendererProps<"string"> & { widgetProps?: ... }
  // remap to the internal props shape expected above
  return (
    <EntitySelectInternal
      field={p.field}
      controlProps={{
        name: p.controlProps.name,
        value: p.controlProps.value,
        onChange: p.controlProps.onChange,
        onBlur: p.controlProps.onBlur,
      }}
      error={p.error}
      widgetProps={p.widgetProps}
    />
  );
};

// Register globally: entity-select is valid for fields of kind "string"
// registerWidgetGlobal("string", "entity-select", EntitySelectWidget);
