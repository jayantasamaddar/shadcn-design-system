import { useEffect } from "react";
import {
  ArrayPath,
  Controller,
  FieldArray,
  Path,
  useFieldArray,
  UseFormReturn,
} from "react-hook-form";
import z, { TypeOf, ZodObject } from "zod";

import { Button, Input, Label } from "@workspace/ui";

import { FieldDef } from "../../types";

export function PrimitiveArrayEditor<S extends ZodObject<any>>({
  field,
  form,
}: {
  field: FieldDef;
  form: UseFormReturn<z.TypeOf<S>>;
}) {
  const { control, getValues } = form;
  const name = field.name;
  const { fields, append, remove } = useFieldArray({
    control,
    name: name as ArrayPath<TypeOf<S>>,
  });

  // compute arrayChildOverrides if needed (primitives usually no children)
  // On mount, ensure at least one item if none present and no defaults
  useEffect(() => {
    const current = getValues?.()[name];
    if (Array.isArray(current) && current.length > 0) return;

    // otherwise append blank
    append(
      (field.itemKind === "number" ? undefined : "") as FieldArray<
        TypeOf<S>,
        ArrayPath<TypeOf<S>>
      >,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run only once on mount

  return (
    <div className="" style={{ marginBottom: 12 }}>
      <div className="flex items-center justify-between">
        <Label
          className={`${field.hidden ? "hidden" : "inline-flex items-center gap-2"} pb-2 font-bold`}
        >
          {field.label}
        </Label>
      </div>
      <div className="flex flex-col gap-2">
        {fields.map((item, idx) => (
          <div key={item.id} className="flex items-center gap-2">
            <Controller
              name={`${name}.${idx}` as Path<TypeOf<S>>}
              control={control}
              render={({ field: childField }) => (
                <Input
                  className="w-80"
                  name={childField.name}
                  type={field.itemKind === "number" ? "number" : "string"}
                  value={childField.value ?? ""}
                  onChange={(e) => childField.onChange(e.target.value)}
                  onBlur={childField.onBlur}
                />
              )}
            />
            <Button variant="outline" type="button" onClick={() => remove(idx)}>
              Remove
            </Button>
          </div>
        ))}
      </div>
      <Button
        className="mt-2"
        type="button"
        onClick={() =>
          append(undefined as FieldArray<z.TypeOf<S>, ArrayPath<z.TypeOf<S>>>)
        }
      >
        Add
      </Button>
    </div>
  );
}
