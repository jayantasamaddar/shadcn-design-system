import {
  Checkbox,
  Input,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SingleDatePicker,
  Switch,
} from "@workspace/ui";

import { FieldDef, FieldRendererProps } from "./types";

/**
 * FieldWrapper is meant to wrap a form element and add decorative and descriptive information elements like Label and Error to it.
 *
 * TO DO: Consider extending to add tooltip and other descriptive or help info to input fields.
 */
export function FieldWrapper({
  field: f,
  error,
  children,
}: {
  field: FieldDef;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col" style={{ marginBottom: 12 }}>
      <Label
        className={`${f.hidden ? "hidden" : "inline-flex items-center gap-2"} pb-2 font-bold`}
      >
        <span>{f.label}</span>
        {f.required && <span className="text-red-500">*</span>}
      </Label>
      {!f.hidden && children}
      {error && <div style={{ color: "crimson", fontSize: 12 }}>{error}</div>}
    </div>
  );
}

/**
 *
 * Renders the default form elements
 */
export function DefaultRenderer({
  field: f,
  controlProps: p,
}: {
  field: FieldDef;
  controlProps: FieldRendererProps<any>["controlProps"];
}) {
  switch (f.kind) {
    case "string":
      return (
        <Input
          name={p.name.toString()}
          type="text"
          disabled={f.disabled}
          readOnly={f.readOnly}
          hidden={f.hidden}
          value={p.value ?? ""}
          onChange={(e) => p.onChange(e.target.value)}
          onBlur={p.onBlur}
        />
      );
    case "number":
      return (
        <Input
          name={p.name.toString()}
          type="number"
          inputMode="decimal"
          disabled={f.disabled}
          readOnly={f.readOnly}
          hidden={f.hidden}
          value={p.value ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            p.onChange(
              e.target.value === "" ? undefined : Number(e.target.value),
            );
          }}
          onBlur={p.onBlur}
        />
      );
    case "boolean": {
      let markup: React.JSX.Element;
      switch (f.widget) {
        case "switch": {
          markup = (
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
              <p className={`text-sm${f.disabled && "text-gray-400"}`}>
                {f.description}
              </p>
            </div>
          ) : (
            markup
          );
        }
        default: {
          markup = (
            <Checkbox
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
              {f.description}
            </div>
          ) : (
            markup
          );
        }
      }
    }

    case "date":
      return (
        !f.hidden && (
          // <Input
          //   type="date"
          //   name={p.name.toString()}
          //   disabled={f.disabled}
          //   readOnly={f.readOnly}
          //   hidden={f.hidden}
          //   value={p.value ? toDateInput(p.value) : ""}
          //   onChange={(e) =>
          //     p.onChange(e.target.value ? new Date(e.target.value) : undefined)
          //   }
          //   onBlur={p.onBlur}
          // />
          <SingleDatePicker
            disabled={f.disabled}
            selected={f.defaultValue}
            onSelect={p.onChange}
            onDayBlur={p.onBlur}
          />
        )
      );
    case "enum":
      return (
        <Select
          name={p.name.toString()}
          disabled={f.disabled}
          onValueChange={(v) => p.onChange(v)}
          value={p.value ?? ""}
        >
          <SelectTrigger className="w-96">
            <SelectValue placeholder="Select..." />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup onBlur={p.onBlur}>
              {/* <SelectLabel>Fruits</SelectLabel> */}
              {f.options?.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      );
    //   return (
    //     <select
    //       name={p.name.toString()}
    //       value={p.value ?? ""}
    //       onChange={(e) => p.onChange(e.target.value)}
    //       onBlur={p.onBlur}
    //     >
    //       <option value="" disabled>
    //         Select…
    //       </option>
    //       {f.options?.map((o) => (
    //         <option key={o.value} value={o.value}>
    //           {o.label}
    //         </option>
    //       ))}
    //     </select>
    //   );
    case "array":
      // by default: simple comma-separated editor (override via renderers in real apps)
      return (
        <Input
          type="text"
          name={p.name.toString()}
          disabled={f.disabled}
          readOnly={f.readOnly}
          hidden={f.hidden}
          value={Array.isArray(p.value) ? p.value.join(", ") : ""}
          onChange={(e) =>
            p.onChange(
              e.target.value
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean),
            )
          }
          onBlur={p.onBlur}
          placeholder="a, b, c"
        />
      );
    default:
      return (
        <Input
          name={p.name.toString()}
          type="text"
          disabled={f.disabled}
          readOnly={f.readOnly}
          hidden={f.hidden}
          value={p.value ?? ""}
          onChange={(e) => p.onChange(e.target.value)}
          onBlur={p.onBlur}
        />
      );
  }
}
