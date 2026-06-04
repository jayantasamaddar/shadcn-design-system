import {
  Country,
  CountryDropdown,
} from "@workspace/ui/components/country-dropdown";

import type { WidgetComponent } from "../types";

export interface CountrySelectWidgetProps {
  slim?: boolean;
  options?: Country[];
  // optionFilterFn?: (country: Country) => boolean;
}

export function countrySelectWidgetProps(p: CountrySelectWidgetProps) {
  return p;
}

export const CountrySelectWidget: WidgetComponent<
  "enum",
  CountrySelectWidgetProps
> = ({ field: f, controlProps: p, widgetProps }) => {
  const checks: { kind: string; value: number }[] =
    f.zod._def?.checks?.length > 0
      ? f.zod._def.checks
      : f.zod._def.innerType._def.checks;
  const { min, max } = checks.reduce(
    (acc, check) => {
      if (check.kind === "min") {
        acc.min = check.value;
      }
      if (check.kind === "max") {
        acc.max = check.value;
      }
      return acc;
    },
    {} as { min?: number; max?: number },
  );

  return (
    <CountryDropdown
      disabled={f.disabled}
      defaultValue={p.value}
      onChange={(v) => {
        if (f.defaultValue) {
          if (f.defaultValue.length === 2) {
            return p.onChange(v.alpha2);
          } else if (f.defaultValue.length === 3) {
            return p.onChange(v.alpha3);
          } else {
            return p.onChange(v.name);
          }
        }
        if (min && max && v.alpha2.length === max) {
          return p.onChange(v.alpha2);
        } else if (min && max && v.alpha3.length === max) {
          return p.onChange(v.alpha3);
        } else {
          return p.onChange(v.name);
        }
      }}
      {...widgetProps}
    />
  );
};
