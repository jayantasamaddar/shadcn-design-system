/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, UseFormReturn } from "react-hook-form";
import z, { ZodEffects } from "zod";

import { Button, Card, CardContent, CardHeader, Dialog } from "@workspace/ui";

import { DialogFormMarkup } from "../DialogForm";
import { DefaultRenderer, FieldWrapper } from "./components";
import {
  compileFieldProps,
  evaluateShowIf,
  extractFields,
  getError,
  mergeFieldProps,
  resolveDefaultValues,
  resolveRuntimeFieldOverride,
} from "./helpers";
import type {
  DotPaths,
  FieldDef,
  FieldKind,
  FieldOverride,
  FieldPropsByKindMap,
  // FieldRendererFn,
  FieldRendererMap,
  KindRendererMap,
  LayoutNode,
  ZodObjectAnyOptionallySuperRefined,
} from "./types";
import {
  defaultWidgetsRegistry,
  useWidgetRegistry,
  WidgetRegistry,
} from "./widgets";
import { ObjectArrayEditor } from "./widgets/components";
import { PrimitiveArrayEditor } from "./widgets/components/PrimitiveArrayEditor";

// type Primitive =
//   | ZodString
//   | ZodNumber
//   | ZodBoolean
//   | ZodDate
//   | ZodEnum<[string, ...string[]]>
//   | ZodNativeEnum<any>;

type CommonHandlers<T> = {
  onSubmit: (data: T) => void | Promise<void>;
  onChange?: (name: string, value: any, all: T) => void;
  onSelect?: (name: string, value: any, all: T) => void; // useful for enums/selects
};

// type CompiledFieldPropRule = {
//   pattern: RegExp;
//   override: FieldOverride;
//   specificity: number;
// };

// export interface FieldRendererProps<S extends ZodObjectAnyOptionallySuperRefined> {
//   field: FieldDef,
// }

export interface LayoutNodeRendererProps<
  S extends ZodObjectAnyOptionallySuperRefined,
> {
  node: LayoutNode<S>;
  fieldMap: Record<string, FieldDef>;
}

/**
 * Props for the FormBuilder
 *
 * @export
 * @typedef {FormBuilderProps}
 * @template {ZodObjectAnyOptionallySuperRefined} S
 * @template {Record<DotPaths<z.infer<S>>, FieldKind>} F
 * @template {WidgetRegistry} [R=typeof defaultWidgetsRegistry]
 */
export type FormBuilderProps<
  S extends ZodObjectAnyOptionallySuperRefined,
  F extends Record<DotPaths<z.infer<S>>, FieldKind>,
  R extends WidgetRegistry = typeof defaultWidgetsRegistry,
> = {
  form?: UseFormReturn<z.infer<S>>;
  asDialog?: boolean; // If true, form will be rendered inside a dialog (using the Dialog component from ui)
  dialogProps?: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
    title: string;
    trigger(): React.JSX.Element;
  }; // Props for the Dialog component if asDialog is true
  schema: S | ZodEffects<S>;
  defaultValues?: Partial<z.infer<S>>;
  kindRenderers?: KindRendererMap;
  fieldRenderers?: FieldRendererMap<z.infer<S>>;
  widgets?: R;
  layout?: LayoutNode<S>[];
  submitLabel?: string | React.ReactNode;
  fieldProps?: FieldPropsByKindMap<S, F, R>;
} & CommonHandlers<z.infer<S>>;

/*************************************************************************************/
// MAIN COMPONENT
/*************************************************************************************/

// Form Builder is a component that helps build forms seamlessly by supplying a
export const FormBuilder = <
  S extends ZodObjectAnyOptionallySuperRefined,
  F extends Record<DotPaths<z.infer<S>>, FieldKind>,
  R extends WidgetRegistry = typeof defaultWidgetsRegistry,
>({
  form: externalForm,
  ...props
}: FormBuilderProps<S, F, R>) => {
  /*------------------------------------------------------------------------------------------------------------------*/
  // VARIABLES
  /*------------------------------------------------------------------------------------------------------------------*/

  /** Resolved list of field objects containing information required to render and validate them  */
  const fields = React.useMemo(() => {
    const raw = props.schema;
    const resolvedSchema =
      raw instanceof ZodEffects ? (raw as any)._def.schema : raw;

    return mergeFieldProps(extractFields(resolvedSchema), props.fieldProps);
  }, [props.schema, props.fieldProps]);

  /** A hash map comprising of field names mapped to field. */
  const fieldMap = React.useMemo(() => {
    const map: Record<string, FieldDef> = {};
    fields.forEach((f) => {
      map[f.name] = f;
    });
    return map;
  }, [fields]);

  // const f: FieldRendererProps<typeof fieldMap, "name"> = {
  //   field: "random",
  //   controlProps: {
  //     name:
  //   }
  // }
  // }

  /** Resolve default values by merging zod.default() set at the zod schema level with props.defaultValues */
  const defaultValues = React.useMemo(
    () => resolveDefaultValues(fields, props.defaultValues),
    [fields, props.defaultValues],
  );

  /** The form object after resolving external form supplied as props and any defaultValues */
  let form: UseFormReturn<z.TypeOf<S>> = useForm<z.infer<S>>({
    resolver: zodResolver(props.schema as any),
    defaultValues, // Merged zod schema level defaults with props.defaultValues
    mode: "onChange",
  });
  if (externalForm) {
    form = externalForm;
  }

  const {
    handleSubmit,
    control,
    formState: { errors },
    watch,
    getValues,
  } = form;

  // ---------- Build list of dependencies used by showIf across all fields ----------
  const showIfDepsPerField = React.useMemo(() => {
    const map: Record<string, string[]> = {};
    function collectFromCond(cond: any, acc: Set<string>) {
      if (!cond) return;
      if (cond.$and)
        return cond.$and.forEach((c: any) => collectFromCond(c, acc));
      if (cond.$or)
        return cond.$or.forEach((c: any) => collectFromCond(c, acc));
      if (cond.$not) return collectFromCond(cond.$not, acc);
      // field comparison
      if (cond.field) acc.add(String(cond.field));
    }

    for (const f of fields) {
      const acc = new Set<string>();
      collectFromCond(f.showIf, acc);
      map[f.name] = Array.from(acc);
    }
    return map;
  }, [fields]);

  // union of all deps for watch subscription
  const allShowIfDeps = React.useMemo(() => {
    const s = new Set<string>();
    for (const arr of Object.values(showIfDepsPerField)) {
      for (const p of arr) s.add(p);
    }
    return Array.from(s);
  }, [showIfDepsPerField]);

  const allValues = watch();
  const watchedShowIfValues = watch(allShowIfDeps as any[]);

  // ---------- Compute visibility map using memoization ----------
  // Use the watched subset as the trigger; evaluator receives full allValues so it can access any field if needed.
  const visibilityMap = React.useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const f of fields) {
      try {
        const cond = f.showIf;
        // evaluateShowIf accepts generic S but runtime we just pass the values object
        // We pass full allValues so widgetProps can use any field; memoization is driven by watchedShowIfValues above.
        map[f.name] = cond
          ? evaluateShowIf(cond, allValues as Record<string, any>, f.name)
          : true;
      } catch (err) {
        // In non-production environments: emit errors
        if (process.env.NODE_ENV !== "production") {
          console.error("Error evaluating showIf for field", f.name, err);
        }
        // In production: Hide on error (Fail-safe)
        map[f.name] = false;
      }
    }
    return map;
    // Dependencies: when watchedShowIfValues changes, re-evaluate
  }, [
    JSON.stringify(watchedShowIfValues ?? []),
    fields,
    JSON.stringify(allValues ?? {}),
  ]);

  // ---------- Resolve dynamic widgetProps & options (memoized) ----------
  // These run when allValues changes (safe fallback). If you want more granular deps you can provide widgetPropsDeps in overrides.
  // const resolvedFieldRuntimeProps = React.useMemo(() => {
  //   const map: Record<
  //     string,
  //     { widgetProps?: any; options?: { label: string; value: string }[] }
  //   > = {};
  //   for (const f of fields) {
  //     const wprops = (f as any).widgetProps;
  //     const opts = (f as any).options;
  //     const resolvedWidgetProps =
  //       typeof wprops === "function"
  //         ? wprops(allValues as Record<string, any>)
  //         : wprops;
  //     const resolvedOptions =
  //       typeof opts === "function"
  //         ? opts(allValues as Record<string, any>)
  //         : opts;
  //     map[f.name] = {
  //       widgetProps: resolvedWidgetProps,
  //       options: resolvedOptions,
  //     };
  //   }
  //   return map;
  // }, [JSON.stringify(allValues ?? {}), fields]);

  console.log(allValues);
  const compiledFieldProps = React.useMemo(
    () => compileFieldProps(props.fieldProps as Record<string, FieldOverride>),
    [props.fieldProps],
  );

  const { registry } = useWidgetRegistry();

  const renderField = (field: FieldDef, ctx?: { index: number }) => {
    // If showIf resolved to false, do not render
    if (field.name in visibilityMap && !visibilityMap[field.name]) {
      return null;
    }
    // if (field.showIf) {
    //   const visible = evaluateShowIf(field.showIf, allValues, field.name);
    //   if (!visible) return null;
    // }

    // 🔥 runtime INDEX / numeric resolution
    const runtimeOverride = resolveRuntimeFieldOverride(
      field.name,
      compiledFieldProps,
    );

    const f: FieldDef = runtimeOverride
      ? {
          ...field,
          disabled: runtimeOverride.disabled ?? field.disabled,
          readOnly: runtimeOverride.readOnly ?? field.readOnly,
          hidden: runtimeOverride.hidden ?? field.hidden,
          widget: runtimeOverride.widget ?? field.widget,
          widgetProps: runtimeOverride.widgetProps ?? field.widgetProps,
          showIf: runtimeOverride.showIf ?? field.showIf,
        }
      : field;

    if (f.hidden) return null;

    // Use resolved runtime widgetProps/options (if any)
    // const runtime = resolvedFieldRuntimeProps[f.name] || {};
    // const mergedField: FieldDef = {
    //   ...f,
    //   widgetProps: runtime.widgetProps ?? f.widgetProps,
    //   options: runtime.options ?? f.options,
    // };

    // Precedence of render
    // 1. FieldRenderer
    // 2. Widget
    // 3. KindRenderer
    // 4. Default
    const Widget = f.widget
      ? (registry?.[f.kind]?.[f.widget] as React.ComponentType<any>)
      : undefined;

    const renderer =
      props.fieldRenderers?.[f.name] ||
      (!Widget && props.kindRenderers?.[f.kind]);

    // -----------------------------------------------------------------------
    // HANDLE ARRAYS BEFORE THE DEFAULT Controller PATH
    // -----------------------------------------------------------------------
    if (f.kind === "array" && !Widget) {
      // precedence: 1) fieldRenderer 2) widget (array widget) 3) array editors (primitive/object) 4) fallback (primitive editor)
      if (renderer) {
        // fieldRenderer expects controlProps signature — we need to synthesize controlProps for the whole array
        // use useController to get accessors. We'll render via a small wrapper component so hooks aren't conditional in the top-level function.
        return <PrimitiveArrayEditor key={f.name} field={f} form={form} />;
      }
      if (f.itemKind === "discriminated_union" || f.itemKind === "object") {
        return (
          <ObjectArrayEditor
            key={f.name}
            field={f}
            form={form}
            renderField={renderField}
          />
        );
      }
      return <PrimitiveArrayEditor key={f.name} field={f} form={form} />;
    }

    return (
      <Controller
        key={f.name}
        name={f.name as any}
        control={control}
        render={({ field }) => {
          const error = getError(errors, f.name);
          const controlProps = {
            control,
            value: field.value,
            onChange: (v: any) => {
              field.onChange(v);
              props.onChange?.(f.name, v, {
                ...(allValues as any),
                [f.name]: v,
              });
              // console.log({ name: f.name, value: v });
              if (f.kind === "enum")
                props.onSelect?.(f.name, v, allValues as any);
            },
            onBlur: field.onBlur,
            name: field.name,
          };

          if (renderer) {
            return (
              <FieldWrapper field={f} error={error}>
                {renderer({ field: f, controlProps, error })}
              </FieldWrapper>
            );
          }

          // Render widgets after resolving runtime widgetProps. widgetProps can either be provided in two ways:
          // (1) As an object - Values passed as static fields (can be reactive state)
          // (2) As a function - When ometimes the computation may be required to be done at runtime.
          // If a function is passed as widgetProps, it is evaluated at runtime.
          // E.g. Use case: This is ideal for dynamic dropdowns nested in arrays, that depend some other field.
          if (Widget) {
            let resolvedWidgetProps = f.widgetProps;
            if (typeof resolvedWidgetProps === "function") {
              resolvedWidgetProps = resolvedWidgetProps({
                name: f.name,
                index: ctx?.index,
                values: getValues(),
                discriminatorOptions:
                  f.conditional?.discriminator.options ?? [],
              });
            }

            return (
              <FieldWrapper field={f} error={error}>
                <Widget
                  field={f}
                  controlProps={controlProps}
                  error={error}
                  widgetProps={resolvedWidgetProps as Record<string, any>}
                />
              </FieldWrapper>
            );
          }

          // Default Renderers
          return (
            <FieldWrapper field={f} error={error}>
              <DefaultRenderer field={f} controlProps={controlProps} />
            </FieldWrapper>
          );
        }}
      />
    );
  };

  /**
   * Renders nodes in a layout
   */
  const LayoutNodeRenderer = React.memo(
    ({ node, fieldMap }: LayoutNodeRendererProps<S>): React.ReactNode => {
      switch (node.type) {
        case "field": {
          const f = fieldMap[node.name];
          if (!f) {
            if (process.env.NODE_ENV !== "production") {
              console.warn(`Field "${node.name}" not found in schema.`);
            }
            return null;
          }
          return renderField(f);
        }

        case "row":
          return (
            <div className={node.className}>
              {node.children.map((child, i) => (
                <LayoutNodeRenderer key={i} node={child} fieldMap={fieldMap} />
              ))}
            </div>
          );

        case "column":
          return (
            <div className={node.className}>
              {node.children.map((child, i) => (
                <LayoutNodeRenderer key={i} node={child} fieldMap={fieldMap} />
              ))}
            </div>
          );

        case "section":
          return (
            <Card className="mb-5">
              {node.title && (
                <CardHeader
                  className={`text-xl font-bold${node.hideTitle === true ? "sr-only" : ""}`}
                >
                  {node.title}
                </CardHeader>
              )}
              <CardContent>
                <div className={node.className}>
                  {node.description && (
                    <p className="sr-only mb-4 text-sm text-muted-foreground">
                      {node.description}
                    </p>
                  )}
                  {node.children.map((child, i) => (
                    <LayoutNodeRenderer
                      key={i}
                      node={child}
                      fieldMap={fieldMap}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          );

        default:
          return null;
      }
    },
  );
  LayoutNodeRenderer.displayName = "LayoutNodeRenderer";

  return props.asDialog && props.dialogProps ? (
    <DialogFormMarkup
      title={props.dialogProps?.title || "Form"}
      trigger={props.dialogProps?.trigger || (() => <Button>Open Form</Button>)}
      open={props.dialogProps?.open}
      onOpenChange={props.dialogProps?.onOpenChange}
      submitLabel={props.submitLabel}
      onSubmit={handleSubmit(props.onSubmit)}
    >
      {fields.map((f, index) => renderField(f, { index }))}
    </DialogFormMarkup>
  ) : (
    <form onSubmit={handleSubmit(props.onSubmit)} noValidate>
      {props.layout
        ? props.layout.map((node, i) => (
            <LayoutNodeRenderer key={i} node={node} fieldMap={fieldMap} />
          ))
        : fields.map((f, index) => renderField(f, { index }))}
      <Button type="submit" className="inline-flex items-center gap-2">
        {props.submitLabel ?? "Submit"}
      </Button>
    </form>
  );
};

/*************************************************************************************/
// Helpers
/*************************************************************************************/

// function ArrayField({
//   field: f,
//   error,
//   children,
// }: {
//   field: FieldDef;
//   error?: string;
//   children: React.ReactNode;
// }) {
//   return (
//     <FieldWrapper field={f} error={error}>
//       <Input
//           name={p.name.toString()}
//           type="text"
//           disabled={f.disabled}
//           readOnly={f.readOnly}
//           hidden={f.hidden}
//           value={p.value ?? ""}
//           onChange={(e) => p.onChange(e.target.value)}
//           onBlur={p.onBlur}
//         />
//     </FieldWrapper>
//   )
// }
