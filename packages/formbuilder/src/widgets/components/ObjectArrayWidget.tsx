import { useMemo } from "react";
import {
  ArrayPath,
  useController,
  useFieldArray,
  UseFormReturn,
} from "react-hook-form";
import z, { ZodObject } from "zod";

import { Label } from "@workspace/ui";

import { DefaultRenderer } from "../../components";
import { FormBuilderProps } from "../../FormBuilder";
import { getError } from "../../helpers";
import { DotPaths, FieldDef, FieldKind, FieldOverride } from "../../types";
import { defaultWidgetsRegistry } from "../defaults";
import { WidgetRegistry } from "../types";

export function ObjectArrayEditor<
  S extends ZodObject<any>,
  F extends Record<DotPaths<z.infer<S>>, FieldKind>,
  R extends WidgetRegistry = typeof defaultWidgetsRegistry,
>({
  field,
  form,
  props,
  mergedRegistry,
}: {
  field: FieldDef; // has itemFields: FieldDef[] (child defs without index)
  form: UseFormReturn<z.TypeOf<S>>;
  props: FormBuilderProps<S, F, R>;
  mergedRegistry: WidgetRegistry;
}) {
  const { control } = form;
  const name = field.name as ArrayPath<z.TypeOf<S>>;
  const itemFields = field.itemFields ?? [];
  const { fields: arr, append, remove } = useFieldArray({ control, name });

  // Build overrides map for array children from props.fieldProps keys like "tests[].branch_id"
  const arrayChildOverrides = useMemo(() => {
    const map: Record<string, Record<string, FieldOverride>> = {};
    const fp = props.fieldProps as any;
    if (!fp) return map;
    for (const k of Object.keys(fp)) {
      const m = k.match(/^([^.]+)\[\]\.(.+)$/);
      if (m && m[1] && m[2]) {
        const parent = m[1];
        const child = m[2];
        map[parent] = map[parent] || {};
        map[parent][child] = fp[k];
      }
    }
    return map;
  }, [props.fieldProps]);

  const addEmpty = () => {
    // create initial empty object
    const obj: any = {};
    for (const ch of itemFields) obj[ch.name] = undefined;
    append(obj);
  };

  // helper to render a fesized child field within this array item
  function renderSynthesizedField(ch: FieldDef, idx: number) {
    const childPath = `${name}.${idx}.${ch.name}`;
    // fesize merged child def (apply array child overrides)
    const childOverride = arrayChildOverrides[name]?.[ch.name] ?? {};
    const f: FieldDef = {
      ...ch,
      name: childPath,
      disabled: childOverride.disabled ?? ch.disabled,
      hidden: childOverride.hidden ?? ch.hidden,
      readOnly: childOverride.readOnly ?? ch.readOnly,
      widget: childOverride.widget ?? ch.widget,
      widgetProps: childOverride.widgetProps ?? ch.widgetProps,
      showIf: childOverride.showIf ?? ch.showIf,
    };

    // We want to reuse the non-array rendering path. Build controlProps via useController inside a small wrapper.
    return (
      <div key={childPath} className="min-w-0">
        {renderChildFieldForSynth(f)}
      </div>
    );
  }

  // renderChildFieldForSynth uses useController internally and follows the same precedence as renderField for non-array types
  function renderChildFieldForSynth(f: FieldDef) {
    const ctrl = useController({ name: f.name as any, control });
    const error = getError(form.formState.errors, f.name);
    const controlProps = {
      value: ctrl.field.value,
      onChange: (v: any) => {
        ctrl.field.onChange(v);
        props.onChange?.(f.name, v, form.getValues());
        if (f.kind === "enum") props.onSelect?.(f.name, v, form.getValues());
      },
      onBlur: ctrl.field.onBlur,
      name: ctrl.field.name,
    };

    // re-use same precedence: fieldRenderer (per-field exact), widget, kindRenderer, defaultInputFor
    const fieldRenderer =
      props.fieldRenderers?.[
        f.name as keyof typeof props.fieldRenderers as string
      ];
    if (fieldRenderer) {
      return <div>{fieldRenderer({ field: f, controlProps, error })}</div>;
    }

    const Widget = f.widget
      ? (mergedRegistry?.[f.kind]?.[f.widget] as any)
      : undefined;
    if (Widget) {
      return (
        <Widget
          field={f}
          controlProps={controlProps}
          error={error}
          widgetProps={f.widgetProps}
        />
      );
    }

    const kindRenderer = props.kindRenderers?.[f.kind];
    if (kindRenderer) {
      return kindRenderer({ field: f, controlProps, error } as any);
    }
    return <DefaultRenderer field={f} controlProps={controlProps} />;
  }

  return (
    <div style={{ marginBottom: 12 }}>
      <div className="mb-2 flex items-center justify-between">
        <Label>{field.label}</Label>
        <button type="button" onClick={addEmpty}>
          Add item
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {arr.map((item, idx) => (
          <div key={item.id} className="rounded border p-3">
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => remove(idx)}>
                Remove
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {itemFields.map((ch) => renderSynthesizedField(ch, idx))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
