import { useCallback, useEffect, useRef } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ArrayPath, Path, useFieldArray, UseFormReturn } from "react-hook-form";
import z, { TypeOf, ZodObject } from "zod";

import { Button, Label } from "@workspace/ui";

import { FieldDef } from "../../types";
import { ActionButtonsGroup } from "./ActionButtonsGroup";
import { DiscriminatedUnionRowEditor } from "./DiscriminatedUnionRowEditor";

type ObjectArrayEditorProps<S extends ZodObject<any>> = {
  field: FieldDef;
  form: UseFormReturn<z.TypeOf<S>>;
  renderField: (f: FieldDef, ctx?: { index: number }) => React.ReactNode;
};

export function ObjectArrayEditor<S extends ZodObject<any>>({
  field,
  form,
  renderField,
}: ObjectArrayEditorProps<S>) {
  const { control, getValues } = form;
  const name = field.name as ArrayPath<z.TypeOf<S>>;
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { fields, append, remove, move, insert } = useFieldArray({
    control,
    name,
  });

  // Ref guard
  const initializedRef = useRef(false);

  const createEmptyRow = useCallback(() => {
    switch (field.itemKind) {
      case "discriminated_union":
        return {};
      default:
        return undefined;
    }
  }, []);

  const moveRow = useCallback(
    (from: number, to: number) => {
      if (to < 0 || to >= fields.length) return;
      move(from, to);
    },
    [fields.length, move],
  );

  const duplicateRow = useCallback(
    (index: number) => {
      const currentValue = getValues(`${name}.${index}` as Path<TypeOf<S>>);
      if (!currentValue) return;

      const cloned = structuredClone(currentValue);
      const insertIndex = index + 1;

      insert(insertIndex, cloned);

      setTimeout(() => {
        const newId = fields[insertIndex]?.id;
        if (!newId) return;

        rowRefs.current[newId]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 0);
    },
    [getValues, insert, name, fields],
  );

  /* -------------------------------------------------
   * Ensure at least one row exists
   * -------------------------------------------------*/
  useEffect(() => {
    if (initializedRef.current) return;
    const current = getValues(name as any);
    if (!Array.isArray(current) || current.length === 0) {
      append(createEmptyRow() as any);
    }
    initializedRef.current = true;
  }, [append, createEmptyRow, getValues, name]);

  return (
    <div
      className="flex flex-col gap-4 rounded-md border p-4"
      style={{ marginBottom: 12 }}
    >
      {/* -------------------------------
           Header
         ------------------------------- */}
      <div className="flex items-center justify-between">
        <Label
          className={`${field.hidden ? "hidden" : "inline-flex items-center gap-2"} pb-2 font-bold`}
        >
          <span>{field.label}</span>
          {field.required && <span className="text-red-500">*</span>}
        </Label>
      </div>

      {/* -------------------------------
           Rows
         ------------------------------- */}
      <div className="flex flex-col gap-4">
        {fields.map((row, index) => {
          return (
            <div key={row.id} className="relative rounded-md border p-4">
              {/* Remove row */}
              <ActionButtonsGroup
                actions={[
                  {
                    key: "move-up",
                    icon: <ArrowUp className="h-4 w-4" />,
                    onClick: () => moveRow(index, index - 1),
                    disabled: index === 0,
                  },
                  {
                    key: "move-down",
                    icon: <ArrowDown className="h-4 w-4" />,
                    onClick: () => moveRow(index, index + 1),
                    disabled: index === fields.length - 1,
                  },
                  // {
                  //   key: "duplicate",
                  //   icon: <Copy className="h-4 w-4" />,
                  //   onClick: () => duplicateRow(index),
                  // },
                  {
                    key: "delete",
                    icon: <Trash2 className="h-4 w-4" />,
                    onClick: () => remove(index),
                    disabled: index === fields.length - 1,
                    // variant: "destructive",
                  },
                ]}
              />

              {/* -------------------------------
                   Discriminated union row
                 ------------------------------- */}
              {field.itemKind === "discriminated_union" ? (
                <DiscriminatedUnionRowEditor
                  field={field}
                  index={index}
                  form={form}
                  renderField={renderField}
                />
              ) : (
                /* -------------------------------
                     Object row
                   ------------------------------- */
                field.itemFields?.map((childField) => {
                  const prefixedField: FieldDef = {
                    ...childField,
                    name: `${field.name}.${index}.${childField.name}`,
                  };

                  return renderField(prefixedField);
                })
              )}
            </div>
          );
        })}
      </div>
      <Button
        type="button"
        variant="secondary"
        className="w-max"
        onClick={() => append(createEmptyRow() as any)}
      >
        Add Section <Plus />
      </Button>
    </div>
  );
}
