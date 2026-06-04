/* eslint-disable @typescript-eslint/no-explicit-any */
import { DefaultValues } from 'react-hook-form';
import z, {
  ZodArray,
  ZodBoolean,
  ZodDate,
  ZodDefault,
  ZodDiscriminatedUnion,
  ZodEffects,
  ZodEnum,
  ZodNativeEnum,
  ZodNumber,
  ZodObject,
  ZodString,
  type TypeOf,
  type ZodTypeAny,
} from 'zod';

import type {
  ArrayAwarePaths,
  Comparable,
  CompiledFieldPropRule,
  DotPaths,
  FieldDef,
  FieldKind,
  FieldName,
  FieldOverride,
  FieldProps,
  ShowIf,
  ZodObjectAnyOptionallySuperRefined,
} from './types';

export function compileFieldProps(
  fieldProps?: Record<string, FieldOverride>,
): CompiledFieldPropRule[] {
  if (!fieldProps) return [];

  return Object.entries(fieldProps).map(([key, override]) => {
    const regex = new RegExp('^' + key.replace(/\./g, '\\.').replace('[index]', '\\d+') + '$');

    return {
      pattern: regex,
      override,
      specificity: key.split('.').length,
    };
  });
}

// Overrides runtime field attributes with fieldProps
export function resolveRuntimeFieldOverride(
  fieldName: string,
  compiled: CompiledFieldPropRule[],
): FieldOverride | undefined {
  const matches = compiled
    .filter((r) => r.pattern.test(fieldName))
    .sort((a, b) => b.specificity - a.specificity);

  if (!matches.length) return undefined;

  return Object.assign({}, ...matches.map((m) => m.override));
}

// Helpers — unwrap effects/optionals/nullables for inspection
export function unwrap(schema: ZodTypeAny): ZodTypeAny {
  let cur = schema;
  while (true) {
    if (cur instanceof ZodEffects) {
      cur = (cur as any)._def.schema;
      continue;
    }
    if (
      cur?._def?.typeName === 'ZodOptional' ||
      cur?._def?.typeName === 'ZodNullable' ||
      cur instanceof ZodDefault
    ) {
      cur = cur._def.innerType;
      continue;
    }
    break;
  }
  return cur;
}

// Generate Field Kind Map
export function generateFieldKindMap<S extends ZodObject<any>>(
  schema: S | ZodEffects<S>,
): Record<FieldName<S>, FieldKind> {
  const resolvedSchema = schema instanceof ZodEffects ? (schema as any)._def.schema : schema;
  const shape = resolvedSchema.shape;
  const obj: Record<string, FieldKind> = {};
  for (const k in shape) {
    const zod = shape[k];
    const kind = mapZodToKind(zod);
    obj[k] = kind;
  }
  return obj as Record<FieldName<S>, FieldKind>;
}

export function mapZodToKind(schema: ZodTypeAny): FieldKind {
  const base = unwrap(schema);
  // Many zod classes expose constructor.name/typeName, use instance checks where possible
  // Instance checks:
  if (base instanceof ZodBoolean) return 'boolean';
  if (base instanceof ZodNumber) return 'number';
  if (base instanceof ZodString) return 'string';
  if (base instanceof ZodDate) return 'date';
  if (base instanceof ZodEnum || base instanceof ZodNativeEnum) return 'enum';
  if (base instanceof ZodArray) return 'array';
  if (base instanceof ZodObject) return 'object';
  if (base instanceof ZodDefault) return mapZodToKind(base._def.innerType);

  // Fallback to checking _def.typeName (less robust but helpful)
  const tname = (base as any)?._def?.typeName;
  if (typeof tname === 'string') {
    if (tname.includes('String')) return 'string';
    if (tname.includes('Number')) return 'number';
    if (tname.includes('Boolean')) return 'boolean';
    if (tname.includes('Date')) return 'date';
    if (tname.includes('Enum')) return 'enum';
    if (tname.includes('Array')) return 'array';
    if (tname.includes('Object')) return 'object';
  }

  return 'unknown';
}

export function toDateInput(d: Date | string) {
  const date = typeof d === 'string' ? new Date(d) : d;
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getError(errors: any, path: string): string | undefined {
  const parts = path.split('.');
  let cur = errors;
  for (const p of parts) {
    if (!cur) return;
    cur = cur[p];
  }
  return cur?.message || undefined;
}

/** Resolve default values for fields by merging the default for fields supplied as part of zod schema with defaults for fields passed as props */
export function resolveDefaultValues<S extends ZodObjectAnyOptionallySuperRefined>(
  fields: FieldDef[],
  defaultValuesFromProps?: Partial<TypeOf<S>>,
) {
  const zodDefaultValues: Partial<TypeOf<S>> = {};
  for (const f of fields) {
    zodDefaultValues[f.name as DotPaths<z.infer<S>>] = f.defaultValue;
  }
  return Object.assign(zodDefaultValues, defaultValuesFromProps) as DefaultValues<TypeOf<S>>;
}

export function toKind(t: ZodTypeAny): FieldKind {
  const u = unwrap(t);
  if (u instanceof ZodString) return 'string';
  if (u instanceof ZodNumber) return 'number';
  if (u instanceof ZodBoolean) return 'boolean';
  if (u instanceof ZodDate) return 'date';
  if (u instanceof ZodEnum || u instanceof ZodNativeEnum) return 'enum';
  if (u instanceof ZodDiscriminatedUnion) return 'discriminated_union';
  if (u instanceof ZodArray) return 'array';
  if (u instanceof ZodDefault) return toKind(u._def.innerType);
  // objects handled recursively
  if ((u as any)?._def?.typeName === 'ZodObject') return 'object';

  return 'unknown';
}

export function labelize(s: string) {
  return s
    .replaceAll(/[_\-\.]/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

// Extract flat field list from a ZodObject (dot paths for nested)
export function extractFields(schema: ZodObject<any>, prefix = ''): FieldDef[] {
  const shape = schema.shape;
  const fields: FieldDef[] = [];

  for (const [key, zod] of Object.entries<ZodTypeAny>(shape)) {
    const path = prefix ? `${prefix}.${key}` : key;
    const kind = toKind(zod);
    const u = unwrap(zod);

    // Optional or Nullable anywhere in the chain
    const required = !(zod.isOptional() || zod.isNullable());
    // const hasDefault = zod instanceof ZodDefault ||

    /* -------------------------------------------------
     * ARRAY
     * -------------------------------------------------*/
    if (kind === 'array') {
      // rely on zod internals to get the item type
      const itemZod = (u as ZodArray<any>)._def.type;
      const itemUnwrapped = unwrap(itemZod);
      const itemKind = toKind(itemZod); // compute kind of item (string|object|enum|array etc)

      const def: FieldDef = {
        name: path,
        kind: 'array',
        zod,
        label: labelize(key),
        description: zod.description,
        defaultValue: itemZod instanceof ZodDefault && itemZod._def.defaultValue(),
        required,
        itemKind,
        itemZod,
      };

      /* ARRAY OF DISCRIMINATED UNION */
      if (itemKind === 'discriminated_union') {
        const { discriminator, optionsMap } = itemUnwrapped._def;
        // Remove discriminator variant from variants
        const variants = getNonDiscriminatorVariants(discriminator, optionsMap);

        def.itemKind = 'discriminated_union';
        def.conditional = {
          discriminator: {
            field: discriminator,
            options: [...optionsMap.keys()],
          },
          variants,
        };

        fields.push(def);
        continue;
      }

      /* ARRAY OF OBJECT */
      if (itemKind === 'object') {
        def.itemFields = extractFields(itemUnwrapped as ZodObject<any>, ''); // if item is an object, extract its child fields (no prefix)
      }

      /* ARRAY OF ENUM */
      if (itemKind === 'enum') {
        const values =
          itemUnwrapped instanceof ZodEnum
            ? (itemUnwrapped.options as [string, ...string[]])
            : Object.values((itemUnwrapped as ZodNativeEnum<any>)._def.values).filter(
                (v) => typeof v === 'string',
              );
        def.options = values.map((v) => ({ label: labelize(v), value: v })); // if item is enum, you may want to populate options for widget defaults
      }

      fields.push(def);
      continue;
    }

    /* -------------------------------------------------
     * DISCRIMINATED UNION (Non-Array)
     * -------------------------------------------------*/
    if (kind === 'discriminated_union') {
      const { discriminator, optionsMap } = u._def;
      // Remove discriminator variant from variants
      const variants = getNonDiscriminatorVariants(discriminator, optionsMap);

      const def: FieldDef = {
        name: path,
        kind: 'object',
        zod,
        label: labelize(key),
        description: zod.description,
        defaultValue: zod instanceof ZodDefault && zod._def.defaultValue(),
        required,
        itemKind: 'object', // container only
        itemZod: u,
        conditional: {
          discriminator: {
            field: discriminator,
            options: [...optionsMap.keys()],
          },
          variants,
        },
      };

      fields.push(def);
      continue;
    }

    /* -------------------------------------------------
     * OBJECT (FLATTEN)
     * -------------------------------------------------*/
    if (kind === 'object') {
      fields.push(...extractFields(u as ZodObject<any>, path)); // recursively call extractFields and continue for the rest
      continue;
    }

    /* -------------------------------------------------
     * PRIMITIVES
     * -------------------------------------------------*/
    const def: FieldDef = {
      name: path,
      kind,
      zod,
      label: labelize(key),
      description: zod.description,
      defaultValue: zod instanceof ZodDefault && zod._def.defaultValue(),
      required,
    };

    if (kind === 'enum') {
      const values =
        u instanceof ZodEnum
          ? (u.options as [string, ...string[]])
          : Object.values((u as ZodNativeEnum<any>)._def.values).filter(
              (v) => typeof v === 'string',
            );
      def.options = values.map((v) => ({ label: labelize(v), value: v }));
    }

    fields.push(def);
  }

  return fields;
}

/** Return variants after removing the discriminator variant */
export function getNonDiscriminatorVariants(
  discriminator: string,
  optionsMap: Map<string, any>,
): Record<
  string,
  {
    schema: ZodTypeAny;
    fields: FieldDef[];
  }
> {
  // Remove discriminator variant
  const variants: Record<
    string,
    {
      schema: ZodTypeAny;
      fields: FieldDef[];
    }
  > = {};
  for (const [value, schema] of optionsMap) {
    variants[value] = {
      schema,
      fields: extractFields(schema, '').filter((dF) => dF.name !== discriminator),
    };
  }
  return variants;
}

/** Static merging of field definitions with fieldProps.
 * - It assumes `f.name` is a schema-level name
 * - It assumes overrides are keyed by exact names
 * - It tries to pre-handle array children via tests[].child.
 * - However, It tries to pre-handle array children via `tests[].child`, but array indices don't exist at runtime.
 * - Thus, tests[].child is a schema hint, not a runtime path. Runtime paths look like: `tests.0.child`.
 *
 *
 * Note: This doesn't handle runtime merge. E.g. when an array element is added.
 */
export function mergeFieldProps<S extends ZodTypeAny>(
  fields: FieldDef[],
  fieldProps?: FieldProps<S>,
): FieldDef[] {
  if (!fieldProps) return fields;

  // cast once for indexing
  const propsIndexable = fieldProps as Record<string, FieldOverride>;

  // parse array child overrides (tests[].child)
  // const arrayChildOverrides: Record<string, Record<string, FieldOverride>> = {};
  // for (const key of Object.keys(propsIndexable)) {
  //   const m = key.match(/^([^.]+)\[\]\.(.+)$/);
  //   if (m) {
  //     const parent = m[1],
  //       child = m[2];
  //     arrayChildOverrides[parent] = arrayChildOverrides[parent] || {};
  //     arrayChildOverrides[parent][child] = propsIndexable[key];
  //   }
  // }

  //

  // merge user-provided fieldProps into fields (optional)
  return fields.map((f) => {
    const overrides = propsIndexable?.[f.name];
    if (!overrides) return f;
    return {
      ...f,
      // preserve array metadata
      itemKind: (f as any).itemKind,
      itemZod: (f as any).itemZod,
      itemFields: (f as any).itemFields,

      // merge overrides
      disabled: overrides.disabled ?? f.disabled,
      readOnly: overrides.readOnly ?? f.readOnly,
      hidden: overrides.hidden ?? f.hidden,
      widget: overrides.widget ?? f.widget,
      widgetProps: overrides.widgetProps ?? f.widgetProps,
      showIf: overrides.showIf ?? f.showIf,
    };
  });
}

function getValueByDotPath(obj: Record<string, any>, path: string): any {
  const parts = path.split('.');
  let cur: any = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

/** Safe check if a value is RegExp */
function isRegExp(v: any): v is RegExp {
  return Object.prototype.toString.call(v) === '[object RegExp]';
}

/** Compare a single value with a Comparable comparator (supports RegExp for strings) */
function compareComparable(val: any, comp: Comparable | undefined, op: '$eq' | '$ne'): boolean {
  //   if (comp === undefined) return true; // no comparator applied
  if (isRegExp(comp)) {
    // only meaningful for string-like values
    const s = val == null ? '' : String(val);
    const matched = comp.test(s);
    return op === '$eq' ? matched : !matched;
  } else {
    // normal strict equality
    return op === '$eq' ? val === comp : val !== comp;
  }
}

/** Check membership where candidates may be RegExp */
function arrayIncludesComparable(arr: Comparable[], val: any): boolean {
  for (const candidate of arr) {
    if (isRegExp(candidate)) {
      if (candidate.test(String(val ?? ''))) return true;
    } else {
      if (val === candidate) return true;
    }
  }
  return false;
}

/** Evaluate a single FieldComparison for given values */
export function evaluateShowIf<S extends ZodObjectAnyOptionallySuperRefined>(
  showIf: ShowIf<S, ArrayAwarePaths<z.infer<S>>>,
  values: Record<string, any>,
  currentField: string,
): boolean {
  // Logical operators
  if ('$and' in showIf) {
    return showIf.$and.every((c) => evaluateShowIf(c, values, currentField));
  }
  if ('$or' in showIf) {
    return showIf.$or.some((c) => evaluateShowIf(c, values, currentField));
  }
  if ('$not' in showIf) {
    return !evaluateShowIf(showIf.$not, values, currentField);
  }

  // Field comparison
  let field: string = showIf.field;

  // Do not evaluate if field to evaluate is current field (i.e. a field cannot set a condition against itself)
  // Typescript provides compile-time protection already. This is for runtime protection as a fail-safe (for e.g. if TS is not used).
  if (field === currentField) return true;

  if (field.includes('[index]')) {
    const indexContext = extractIndexContext(currentField);
    field = resolveShowIfFieldPath(field, indexContext);
  }

  const val = getValueByDotPath(values, String(field));

  if ('$eq' in showIf) {
    if (!compareComparable(val, showIf.$eq, '$eq')) return false;
  }
  if ('$ne' in showIf) {
    if (!compareComparable(val, showIf.$ne, '$ne')) return false;
  }

  if ('$gt' in showIf && showIf.$gt !== undefined) {
    if (!(Number(val) > showIf.$gt)) return false;
  }
  if ('$gte' in showIf && showIf.$gte !== undefined) {
    if (!(Number(val) >= showIf.$gte)) return false;
  }
  if ('$lt' in showIf && showIf.$lt !== undefined) {
    if (!(Number(val) < showIf.$lt)) return false;
  }
  if ('$lte' in showIf && showIf.$lte !== undefined) {
    if (!(Number(val) <= showIf.$lte)) return false;
  }

  if ('$empty' in showIf) {
    if (Array.isArray(val)) {
      return (val.length === 0) === showIf.$empty;
    } else if (typeof val === 'object') {
      return (Object.keys(val).length === 0) === showIf.$empty;
    } else if (typeof val === 'string') {
      return (val.trim() === '') === showIf.$empty;
    } else return !val === showIf.$empty;
  }
  if ('$in' in showIf && Array.isArray(showIf.$in)) {
    if (!arrayIncludesComparable(showIf.$in, val)) return false;
  }
  if ('$nin' in showIf && Array.isArray(showIf.$nin)) {
    if (arrayIncludesComparable(showIf.$nin, val)) return false;
  }

  return true;
}

/** Extract index context for a fieldName which is following the DotsPath convention `tests.2.name`. Results in: `{ tests: 2 }`. */
export function extractIndexContext(fieldName: string): Record<string, number> {
  const parts = fieldName.split('.');
  const map: Record<string, number> = {};

  for (let i = 0; i < parts.length; i++) {
    if (/^\d+$/.test(parts[i] as string)) {
      map[parts[i - 1] as string] = Number(parts[i]);
    }
  }

  return map;
}

/** Resolve the wildcard with the actual index value for the render field */
export function resolveShowIfFieldPath(
  showIfField: string,
  indexContext: Record<string, number>,
  wildcard: string = '[index]',
): string {
  const parts = showIfField.split('.');
  return parts
    .map((p, i) => {
      if (p === wildcard) {
        const parent = parts[i - 1];
        const idx = indexContext[parent as string];
        if (idx === undefined) {
          throw new Error(`${wildcard} could not be resolved in ${showIfField}`);
        }
        return String(idx);
      }
      return p;
    })
    .join('.');
}
