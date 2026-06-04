import { Path, UseFormReturn } from 'react-hook-form';
import z, { TypeOf, ZodObject } from 'zod';

import { labelize } from '../../helpers';
import { FieldDef } from '../../types';

type DiscriminatedUnionRowEditorProps<S extends ZodObject<any>> = {
  /** parent array field */
  field: FieldDef;

  /** index in the array */
  index: number;

  /** RHF form instance */
  form: UseFormReturn<z.TypeOf<S>>;

  /** function that renders a FieldDef (your existing renderField) */
  renderField: (f: FieldDef, ctx?: { index: number }) => React.ReactNode;
};

/** A Discriminated Union Row Editor is a component that renders an object as form fields with one of the fields acting as a `discriminator`.
 * A `discriminator` refers the the field, whose value controls what the rest of the form fields look like.
 *
 * E.g. if the Let's say the `discriminator` field is `gender`. The rest of the fields of the form can be dynamic based on the value of `gender.
 * This dynamic nature of changing the form fields based on value of the discriminator is handled by this component.
 */
export function DiscriminatedUnionRowEditor<S extends ZodObject<any>>({
  field,
  index,
  form,
  renderField,
}: DiscriminatedUnionRowEditorProps<S>) {
  const { watch } = form;

  if (!field.conditional) return null;

  // console.log({ discriminatorField: field });

  const { discriminator, variants } = field.conditional;

  const discriminatorPath = `${field.name}.${index}.${discriminator.field}`;

  // watch discriminator value
  const selectedValue = watch(discriminatorPath as Path<TypeOf<S>>);

  const variant = selectedValue ? variants[selectedValue] : undefined;

  const discriminatorFieldDef: FieldDef = {
    name: discriminatorPath,
    kind: 'enum',
    zod: z.enum(discriminator.options as [string, ...string[]]), // not used here, but ok
    label: labelize(discriminator.field),
    required: true,
    options: discriminator.options.map((o) => ({
      label: labelize(o),
      value: o,
    })),
  };

  return (
    <div className="flex flex-col gap-4 rounded-md border p-4">
      {/* -------------------------------
           Discriminator field (media)
         ------------------------------- */}
      {renderField(discriminatorFieldDef, { index })}

      {/* -------------------------------
           Variant-specific fields
         ------------------------------- */}
      {variant && (
        <div className="flex flex-col gap-3">
          {variant.fields.map((childField) => {
            // IMPORTANT: prefix field name with array path + index
            const prefixedField: FieldDef = {
              ...childField,
              name: `${field.name}.${index}.${childField.name}`,
            };

            return renderField(prefixedField, { index });
          })}
        </div>
      )}
    </div>
  );
}
