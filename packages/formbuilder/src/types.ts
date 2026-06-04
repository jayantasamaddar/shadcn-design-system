import z from 'zod';

import { defaultWidgetsRegistry, type WidgetNamesForKind, type WidgetRegistry } from './widgets';

type Primitive = string | number | boolean | bigint | symbol | null | undefined | Date;

export type FieldKind =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'enum'
  | 'array'
  | 'object'
  | 'discriminated_union'
  | 'unknown';

// Allowed widgets for boolean
type BooleanWidget = 'checkbox' | 'switch';

/** Allowed widgets for Enums */
type EnumWidget = 'select' | 'combobox';
type ArrayWidget = EnumWidget;

/** ZodObject<any> that may or may not be superRefined */
export type ZodObjectAnyOptionallySuperRefined = z.ZodObject<any> | z.ZodEffects<z.ZodObject<any>>;

/** Widget options */
export type FieldWidget = BooleanWidget | EnumWidget | ArrayWidget;

/** Conditional Schema to render variants based on discriminator field value */
export type ConditionalSchema = {
  discriminator: {
    field: string; // "media"
    options: string[]; // ["BLOOD AGAR", "XLD", ...]
  };
  variants: Record<
    string,
    {
      schema: z.ZodTypeAny; // full ZodObject for that variant
      fields: FieldDef[]; // extracted fields for that variant
    }
  >;
};

/** Derive rule for calculating value of a field based on other field values */
export type DeriveRule<
  S extends ZodObjectAnyOptionallySuperRefined,
  K extends ArrayAwarePaths<z.infer<S>>,
> = {
  dependsOn: readonly ArrayAwarePathsExceptSelf<S, K>[];
  map: <D extends readonly ArrayAwarePathsExceptSelf<S, K>[]>(
    values: DependencyValues<S, D>,
    allValues: z.infer<S>,
  ) => ResolveTypeFromPath<z.infer<S>, K> | Promise<ResolveTypeFromPath<z.infer<S>, K>>;
};

/** How a field is defined internally */
export type FieldDef<R extends WidgetRegistry = typeof defaultWidgetsRegistry> = {
  /** Name of the field. Dot path supported: e.g. "test_object.branch_id" */
  name: string;
  /** Kind of field. This information is used to render fields */
  kind: FieldKind;
  /** The zod type */
  zod: z.ZodTypeAny;
  /** The label of the field (if any) */
  label?: string;
  /** The default value of the field (if any) */
  defaultValue?: any;
  description?: string;
  /** Whether field is required */
  required: boolean;
  /** Whether field is disabled */
  disabled?: boolean;
  /** Whether field is readonly */
  readOnly?: boolean;
  /** Whether field is hidden */
  hidden?: boolean;

  // ----- array-specific metadata -----
  // itemKind describes the type of each array element (primitive | object | array | enum | unknown)
  itemKind?: FieldKind;
  // original zod for item (useful for validation/enum extraction)
  itemZod?: z.ZodTypeAny;
  // when itemKind === "object" this contains child field defs (child.name are raw child keys, not dotted)
  itemFields?: FieldDef<R>[];
  // optional hint for UI initial values / min items
  minItems?: number;

  // conditional rendering support
  conditional?: ConditionalSchema;

  // For enums
  options?: { label: string; value: string }[];
  // For replacing defaultInputs
  widget?: string | (R extends WidgetRegistry ? WidgetNamesForKind<R, FieldKind> : string);
  /**
   * Props passed to widgets. These can be static props or dynamic (calculated at runtime).
   * To pass dynamic widgetProps pass a function that has access to a WidgetContext object that can be used to programmatically influence widget behaviour
   */
  widgetProps?:
    | Record<string, any>
    | ((ctx: WidgetContext<Record<string, any>>) => Record<string, any>);
  showIf?: ShowIf<z.ZodObject<any>, string>;
};

/* ---------------------------
   DotPaths helper (for types)
   --------------------------- */

// Utility: dot-paths for a plain object type (arrays are treated as leaves)
type IsPlainObject<T> =
  T extends Record<string, any> ? (T extends Date ? false : T extends any[] ? false : true) : false;

// Turn a ZodObject into a union of all dot-paths
export type DotPaths<T, Prev extends string = ''> = {
  [K in keyof T & string]: IsPlainObject<T[K]> extends true
    ? DotPaths<T[K], Prev extends '' ? K : `${Prev}.${K}`>
    : Prev extends ''
      ? K
      : `${Prev}.${K}`;
}[keyof T & string];

// export type FieldValue<S extends ZodObject<any>> = DotPaths<z.infer<S>>;
export type FieldName<S extends z.ZodObject<any>> = keyof z.infer<S>;

// Prop type for per-field overrides
// export type FieldOverride = {
//   disabled?: boolean;
//   readOnly?: boolean;
//   /** Hide from displaying on the UI. However, the value passed to the Form submission. */
//   hidden?: boolean;
//   /** Widgets allow the styling of defaultInputs to be changed based on the FieldKind and FieldWidget */
//   widget?: FieldWidget;
// };

export type FieldOverride<
  R extends WidgetRegistry | undefined = typeof defaultWidgetsRegistry,
  K extends FieldKind = FieldKind,
> = {
  disabled?: boolean;
  readOnly?: boolean;
  hidden?: boolean;
  // widget name: narrow if R known
  widget?: R extends WidgetRegistry ? WidgetNamesForKind<R, K> : undefined;
  widgetProps?: any;
  showIf?: ShowIf<z.ZodObject<any>, string>;
};

type UnwrapZod<T> =
  // ZodOptional / ZodNullable / ZodDefault / ZodEffects / ZodPromise etc.
  T extends z.ZodOptional<infer U>
    ? UnwrapZod<U>
    : T extends z.ZodNullable<infer U>
      ? UnwrapZod<U>
      : T extends z.ZodDefault<infer U>
        ? UnwrapZod<U>
        : T extends z.ZodEffects<infer U>
          ? UnwrapZod<U>
          : T extends z.ZodBranded<infer U, any>
            ? UnwrapZod<U>
            : T extends z.ZodPipeline<infer U, any>
              ? UnwrapZod<U>
              : T extends z.ZodTypeAny
                ? T
                : unknown;

/* ---------------------------
   Map a Zod type class to FieldKind
   --------------------------- */
type KindFromZodType<T> =
  // look at concrete Zod classes first
  T extends z.ZodString
    ? 'string'
    : T extends z.ZodNumber
      ? 'number'
      : T extends z.ZodBoolean
        ? 'boolean'
        : T extends z.ZodDate
          ? 'date'
          : T extends z.ZodEnum<any> | z.ZodNativeEnum<any>
            ? 'enum'
            : T extends z.ZodArray<any>
              ? 'array'
              : T extends ZodObjectAnyOptionallySuperRefined | z.ZodDiscriminatedUnion<string, any>
                ? 'object'
                : // fallback for other Zod primitives / unions / unknowns
                  'unknown';

/* ---------------------------
   Extract shape from ZodObject
   --------------------------- */
type ZodShape<S> = S extends z.ZodObject<infer Shape> ? Shape : never;

/* ---------------------------
   small utility types
   --------------------------- */

// Convert a union of object types (A | B | C) into an intersection (A & B & C)
type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void
  ? I
  : never;

// Prefix keys of a mapping type with `P.`
// Example: PrefixKeys<'parent', { a: 'x', b: 'y' }> => { 'parent.a': 'x'; 'parent.b': 'y' }
type PrefixKeys<P extends string, M> = {
  [K in keyof M as `${P}.${K & string}`]: M[K];
};

/* top-level map */
type BaseMap<S extends ZodObjectAnyOptionallySuperRefined> = {
  [K in keyof ZodShape<S> & string]: KindFromZodType<UnwrapZod<ZodShape<S>[K]>>;
};

/* ---------- Helper: Kind from an inferred TS type ---------- */
/**
 * - string literal unions -> "enum" (we detect this by `string extends T` false)
 * - plain string -> "string"
 * - arrays -> "array"
 * - objects -> "object"
 * - Date -> "date"
 */
type KindFromType<T> =
  // number and boolean are straightforward
  T extends number
    ? 'number'
    : T extends boolean
      ? 'boolean'
      : T extends Date
        ? 'date'
        : // arrays
          T extends readonly any[]
          ? 'array'
          : // strings: decide between string-literal union (enum) and plain string
            T extends string
            ? string extends T
              ? 'string'
              : 'enum'
            : // objects
              T extends object
              ? 'object'
              : 'unknown';

/** Used to find out whether the object in question is a non-array object */
type IsNonArrayObject<T> = T extends object
  ? T extends readonly any[]
    ? false
    : T extends Function
      ? false
      : true
  : false;

/* ---------- Recursive flattening over a plain TS type T ---------- */
/**
 * Produces an object type where:
 *  - each top-level key becomes "prefix + key": KindFromType<T[key]>
 *  - if T[key] is an object, recurse and prefix nested keys with "prefix + key + '.'"
 *
 * Example:
 *   type T = { a: string; b: { x: number } }
 *   FlattenFieldKinds<T> -> { "a": "string"; "b": "object"; "b.x": "number" }
 */
export type FlattenFieldKinds<T, P extends string = ''> =
  // top-level entries (INCLUDING objects and arrays)
  {
    [K in keyof T & string as `${P}${K}`]: KindFromType<T[K]>;
  } & UnionToIntersection<
    {
      [K in keyof T & string]: IsNonArrayObject<T[K]> extends true
        ? FlattenFieldKinds<T[K], `${P}${K}.`>
        : object;
    }[keyof T & string]
  >;

/* ---------------------------
   Recursive FieldKindMap
   --------------------------- */

/**
 * For a ZodObject S, produce an object type mapping:
 *  - top-level keys -> FieldKind (KindFromZodType)
 *  - plus nested keys for any z.ZodObject fields, prefixed with "parent.child"
 *
 * Implementation strategy:
 *  - Build the base map of top-level keys (BaseMap)
 *  - For each key whose type is a ZodObject, recursively compute FieldKindMap for the inner object,
 *    then PrefixKeys<key, InnerMap>.
 *  - Union the prefix-maps for all keys and turn into an intersection, then intersect with BaseMap.
 */
/* ---------- Public API: FieldKindMap from ZodObject S via z.infer<S> ---------- */
export type FieldKindMap<S extends ZodObjectAnyOptionallySuperRefined> = FlattenFieldKinds<
  z.infer<S>
>;

export type ArrayAwarePaths<T, P extends string = ''> = T extends Primitive
  ? never
  : {
      [K in keyof T & string]: T[K] extends Primitive
        ? // leaf
          `${P}${K}`
        : T[K] extends readonly (infer U)[]
          ? // array boundary → allow INDEX traversal
              | `${P}${K}`
              | `${P}${K}.[index]`
              | (U extends object ? `${P}${K}.[index].${ArrayAwarePaths<U>}` : never)
          : T[K] extends object
            ? // normal object recursion
                `${P}${K}` | `${P}${K}.${ArrayAwarePaths<T[K]>}`
            : never;
    }[keyof T & string];

/* ---------------------------
   FieldKindMap: map each key to its FieldKind
   - We unwrap wrapper types then map to KindFromZodType
   --------------------------- */
// export type FieldKindMap<S extends ZodObjectAnyOptionallySuperRefined> = {
//   [K in keyof ZodShape<S>]: KindFromZodType<UnwrapZod<ZodShape<S>[K]>>;
// };

type InferKindFromType<T> = [NonNullable<T>] extends [string]
  ? 'string'
  : [NonNullable<T>] extends [number]
    ? 'number'
    : [NonNullable<T>] extends [boolean]
      ? 'boolean'
      : [NonNullable<T>] extends [Date]
        ? 'boolean'
        : [NonNullable<T>] extends [Array<any>]
          ? 'array'
          : [NonNullable<T>] extends [object]
            ? 'object'
            : never;

type IsIndexToken<K extends string> = K extends `[${infer Inside}]`
  ? Inside extends 'index'
    ? true
    : false
  : false;

export type ResolveFieldKindFromPath<T, Path extends string> = T extends unknown // <-- forces distribution
  ? _ResolveFieldKindFromPath<T, Path>
  : never;

type _ResolveFieldKindFromPath<T, Path extends string> = Path extends `${infer Key}.${infer Rest}`
  ? IsIndexToken<Key> extends true
    ? NonNullable<T> extends Array<infer U>
      ? ResolveFieldKindFromPath<U, Rest>
      : never
    : Key extends keyof NonNullable<T>
      ? ResolveFieldKindFromPath<NonNullable<NonNullable<T>[Key]>, Rest>
      : never
  : IsIndexToken<Path> extends true
    ? NonNullable<T> extends Array<infer U>
      ? InferKindFromType<U>
      : never
    : Path extends keyof NonNullable<T>
      ? InferKindFromType<NonNullable<T>[Path]>
      : never;

/** Takes in a an array aware path, and returns it's type  */
export type ResolveTypeFromPath<T, Path extends string> = T extends unknown
  ? _ResolveTypeFromPath<T, Path>
  : never;

type _ResolveTypeFromPath<T, Path extends string> = Path extends `${infer Key}.${infer Rest}`
  ? Key extends `[${string}]`
    ? NonNullable<T> extends Array<infer U>
      ? ResolveTypeFromPath<U, Rest>
      : never
    : Key extends keyof NonNullable<T>
      ? ResolveTypeFromPath<NonNullable<NonNullable<T>[Key]>, Rest>
      : never
  : Path extends `[${string}]`
    ? NonNullable<T> extends Array<infer U>
      ? U
      : never
    : Path extends keyof NonNullable<T>
      ? NonNullable<T>[Path]
      : never;

type DependencyValues<
  S extends ZodObjectAnyOptionallySuperRefined,
  D extends readonly ArrayAwarePaths<z.infer<S>>[],
> = {
  [K in keyof D]: D[K] extends ArrayAwarePaths<z.infer<S>>
    ? ResolveTypeFromPath<z.infer<S>, D[K]>
    : never;
};

export type WidgetContext<S> = {
  /** Computed name of the field */
  name: string;
  /** If an array, index can be passed */
  index?: number;
  /** All form values are available for usage */
  values: S;
  /** Possible discriminator options */
  discriminatorOptions?: string[];
};

export type FieldPropsByKindMap<
  S extends ZodObjectAnyOptionallySuperRefined,
  F extends Record<string, FieldKind>,
  R extends WidgetRegistry,
> = {
  // [P in keyof F as F[P] extends "object" ? never : P]
  [P in ArrayAwarePaths<z.infer<S>>]?: {
    /** Flag to disable the field. Disabled fields will not carry the value during form submission. */
    disabled?: boolean;
    /** Flag to set the field to readOnly. Read only fields will not take any user input. */
    readOnly?: boolean;
    /** Flag to set the field to hidden. Hidden fields may hold data and carry the value during form submission. */
    hidden?: boolean;
    /** Select a widget for the field. */
    widget?: WidgetNamesForKind<R, ResolveFieldKindFromPath<z.infer<S>, Extract<P, string>>>;
    /** Allows widgets to define dynamic behavior based on current form values. */
    widgetProps?: Record<string, any> | ((ctx: WidgetContext<z.infer<S>>) => Record<string, any>);
    /** Specifies which fields trigger that dynamic behavior. */
    widgetPropsDeps?: string[];
    /** Dynamically derive props based on value change in other fields */
    deriveFrom?: DeriveRule<S, P>;
    /** Show field based on conditions. If not provided, shows by default, else evaluates visibility. */
    showIf?: ShowIf<S, Extract<P, string>>;
  };
};

// FieldProps keyed by dot-paths of the form values
export type FieldProps<TValues> = Partial<Record<DotPaths<TValues>, FieldOverride>>;

type BaseRendererProps<TValue> = {
  field: FieldDef;
  controlProps: {
    name: string;
    value: TValue;
    onChange: (v: TValue) => void;
    onBlur: () => void;
  };
  error?: string;
};

type EnumValue = string & { __enumBrand: true };

type KindValueMap = {
  string: string | undefined;
  enum: EnumValue | undefined;
  number: number | undefined;
  boolean: boolean | undefined;
  date: Date | string | undefined;
  array: any[] | undefined;
  object: any;
  discriminated_union: any;
  unknown: any;
};

/** Narrowed controlProps value types based on FieldKind  */
export type KindRendererProps<K extends FieldKind> = K extends 'string'
  ? BaseRendererProps<string | undefined>
  : K extends 'number'
    ? BaseRendererProps<number | bigint | undefined>
    : K extends 'boolean'
      ? BaseRendererProps<boolean | undefined>
      : K extends 'date'
        ? BaseRendererProps<Date | string | undefined>
        : K extends 'enum'
          ? BaseRendererProps<string | undefined>
          : K extends 'array'
            ? BaseRendererProps<any[] | undefined>
            : K extends 'object'
              ? BaseRendererProps<Record<string, any>>
              : BaseRendererProps<any>;

// export type KindRendererProps<K extends FieldKind> =
//   BaseRendererProps<
//     K extends "string"
//       ? string | undefined
//       : K extends "number"
//         ? number | bigint | undefined
//         : K extends "boolean"
//           ? boolean | undefined
//           : K extends "date"
//             ? Date | string | undefined
//             : K extends "enum"
//               ? string | undefined
//               : K extends "array"
//                 ? any[] | undefined : K extends "object" ? Record<string, any>
//                 : any
//   > & {
//     __kind?: K; // invisible discriminator
//   };

/** Allow per-type and per-field custom renderers */
export type FieldRendererProps<
  TFieldValues extends Record<string, any>,
  TName extends keyof TFieldValues = keyof TFieldValues,
> = {
  field: FieldDef;
  controlProps: {
    name: TName;
    value: TFieldValues[TName];
    onChange: (v: TFieldValues[TName]) => void;
    onBlur: () => void;
  };
  error?: string;
};

export type KindRendererFn<K extends FieldKind> = (p: KindRendererProps<K>) => React.ReactNode;

export type FieldRendererFn<TValues extends Record<string, any>, K extends keyof TValues> = (
  p: FieldRendererProps<TValues, K>,
) => React.ReactNode;

export type KindRendererMap = Partial<{
  [K in FieldKind]: KindRendererFn<K>;
}>;

export type FieldRendererMap<TValues extends Record<string, any>> = Partial<{
  [K in keyof TValues]: FieldRendererFn<TValues, K>;
}>;

// PathValue: resolves T["a"]["b"] for P = "a.b"
type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T
    ? PathValue<T[K], Rest>
    : unknown
  : P extends keyof T
    ? T[P]
    : unknown;

type FieldRendererForPath<TValues, P extends DotPaths<TValues>> = (props: {
  field: FieldDef;
  controlProps: {
    name: string;
    value: PathValue<TValues, P>;
    onChange: (v: PathValue<TValues, P>) => void;
    onBlur: () => void;
  };
  error?: string;
}) => React.ReactNode;

/***********************************************************************************/
/** Runtime Compilation of `fieldProps` */
/***********************************************************************************/
export type CompiledFieldPropRule = {
  pattern: RegExp;
  override: FieldOverride;
  specificity: number;
};

/***********************************************************************************/
/** Implementation of Conditional Fields */
/***********************************************************************************/

/** Comparable values allowed in comparisons  */
export type Comparable = string | number | boolean | null | undefined | RegExp;

/** A comparison operator */
export type ComparisonOperator =
  | { $eq: Comparable }
  | { $ne: Comparable }
  | { $gt: number }
  | { $gte: number }
  | { $lt: number }
  | { $lte: number }
  | { $in: Comparable[] }
  | { $nin: Comparable[] }
  | { $empty: boolean };

export type ArrayAwarePathsExceptSelf<
  S extends ZodObjectAnyOptionallySuperRefined,
  K extends ArrayAwarePaths<z.infer<S>>,
> = Exclude<ArrayAwarePaths<z.infer<S>>, K>;

export type FieldComparison<
  S extends ZodObjectAnyOptionallySuperRefined,
  K extends ArrayAwarePaths<z.infer<S>>,
> = {
  // field: Exclude<DotPaths<z.infer<S>>, K>;
  field: ArrayAwarePathsExceptSelf<S, K>;
} & ComparisonOperator;

/** A Logical Operator */
export type LogicalOperator<
  S extends ZodObjectAnyOptionallySuperRefined,
  K extends ArrayAwarePaths<z.infer<S>>,
> = { $and: ShowIf<S, K>[] } | { $or: ShowIf<S, K>[] } | { $not: ShowIf<S, K> };

export type ShowIf<
  S extends ZodObjectAnyOptionallySuperRefined,
  K extends ArrayAwarePaths<z.infer<S>>,
> = FieldComparison<S, K> | LogicalOperator<S, K>;

/***********************************************************************************/
/** Layout */
/***********************************************************************************/

export type LayoutNode<S extends ZodObjectAnyOptionallySuperRefined> =
  | FieldNode<S>
  | RowNode<S>
  | ColumnNode<S>
  | SectionNode<S>;

export interface FieldNode<S extends ZodObjectAnyOptionallySuperRefined> {
  type: 'field';
  name: DotPaths<z.infer<S>>;
}

export interface RowNode<S extends ZodObjectAnyOptionallySuperRefined> {
  type: 'row';
  className?: string;
  children: LayoutNode<S>[];
}

export interface ColumnNode<S extends ZodObjectAnyOptionallySuperRefined> {
  type: 'column';
  className?: string;
  width?: string | number;
  children: LayoutNode<S>[];
}

export interface SectionNode<S extends ZodObjectAnyOptionallySuperRefined> {
  type: 'section';
  /** Title of the section */
  title?: string;
  /** Hide title to make it screen-reader only */
  hideTitle?: boolean;
  /** A description for the section */
  description?: string;
  /** CSS classes to add to the section */
  className?: string;
  /** Other Layout Nodes that are part of this section */
  children: LayoutNode<S>[];
}
