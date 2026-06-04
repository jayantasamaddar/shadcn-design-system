# FormBuilder

- [FormBuilder](#formbuilder)
- [Features](#features)
  - [Usage](#usage)
  - [Schema Driven](#schema-driven)
  - [Custom Rendering](#custom-rendering)
  - [Widget Registry](#widget-registry)
  - [Conditional Rendering](#conditional-rendering)
    - [Objects](#objects)
      - [Approach 1: Use a Flat Schema and flatten nested fields](#approach-1-use-a-flat-schema-and-flatten-nested-fields)
  - [Form Styling and Layout](#form-styling-and-layout)
  - [Dates](#dates)
    - [Single Date](#single-date)
  - [Single Date-Time](#single-date-time)

The `FormBuilder` component provides a simple API to building and managing form-internals in React-powered front-ends by deriving form elements based on a `zod` schema.

One of the front-end bottlenecks to building enterprise level applications is the building and managing of multiple forms. This can easily take a lot of developer time just setting up these forms. Furthermore, any changes to the forms (adding and removing of fields), and the new form elements have to be manually added.
`FormBuilder` solves this by introducing a schema-first approach. A simple `zod` schema passed as a prop controls the rendering of the form elements.

**"Want a new form field?"** -> **Add a line to the `zod` schema**
**"Want to remove a form field?"** -> **Remove the line from the zod schema**

As simple as that.

You also get full control of the rendering of form elements, plugging into form field changes and submission.

---

# Features

1. Standardizes rendering of **Forms** in an application using a schema-first approach.
2. Custom Rendering of Form Elements:
   - FieldRenderer
   - Pluggable Widget Registry
   - KindRenderer
3. Conditional rendering of a form element on a per field basis using a `fieldProps.[field].showIf`.
   - numeric operators
   - string operators
   - membership
   - negation
   - nested logical expressions
   - dynamic option sets
   - conditional field visibility
   - conditional widget selection
4. Form Styling and Layout
5. Event Handling (`onChange`, `onBlur`, `onSubmit`)

---

## Usage

Standardized usage of the FormBuilder.

```tsx
"use client";
import { z } from "zod";
import { FormBuilder } from "@/components/FormBuilder";
import { Page } from "@/components/sections";
import { Switch } from "@nexthis/ui";

const sampleTypes = ["blood", "urine", "sputum", "tissue", "fluid"] as const;
const sampleStatus = [
  "pending", // Sample container given to customer and is pending collection
  "collected", // Sample is collected
  "accepted", // Sample is accepted by Department technician
  "processing", // Sample is being processed in-lab
  "in-review", // Sample processing is completed and is being evaluated for results
  "done", // Sample result is generated, and is considered done
] as const;
export type SampleType = (typeof sampleTypes)[number];
export type SampleStatus = (typeof sampleStatus)[number];

const sampleSchema = z.object({
  sample_type: z.enum(sampleTypes),
  sample_status: z.enum(sampleStatus),
  archived: z.boolean().describe("This sample will be archived"),
  consent: z.boolean().describe("Patient consent to send sample for research"),
  patient_id: z.string().uuid("Invalid Patient ID"),
  organization_id: z.string().uuid("Invalid Organization ID"),
  branch_id: z.string().uuid("Invalid Branch ID"),
});

export default function NewSamplePage() {
  return (
    <Page heading="New Sample">
      <FormBuilder
        schema={sampleSchema}
        defaultValues={{
          archived: false,
          patient_id: "65661481-eaa8-4855-8885-e65023fdb35c",
          organization_id: "8b735d02-6ec7-4700-a27d-ceec056c983f",
          branch_id: "75b218c1-7180-4cd6-b9a2-b100a08786e7",
        }}
        fieldProps={{
          organization_id: {
            hidden: true,
          },
          branch_id: {
            hidden: true,
          },
        }}
        onChange={(name, value, all) => {
          // cross-field logic? do it here
          // console.log("changed", name, value, all);
        }}
        onSelect={(name, value) => {
          // special handling for selects
          // console.log("select", name, value);
        }}
        onSubmit={async (data) => {
          // call API; server expects ISO date for launchDate
          // const payload = { ...data, launchDate: data.launchDate?.toISOString() ?? null };
          // await api.createProduct(payload);
          alert(JSON.stringify(data, null, 2));
        }}
        // fieldRenderers={{
        //   archived: ({ field: f, controlProps: p }) => {
        //     const markup = (
        //       <Switch
        //         name={p.name}
        //         disabled={f.disabled}
        //         hidden={f.hidden}
        //         checked={!!p.value}
        //         onCheckedChange={(state) => p.onChange(state)}
        //         onBlur={p.onBlur}
        //       />
        //     );
        //     return f.description ? (
        //       <div className="flex items-center gap-2">
        //         {markup}
        //         {f.description}
        //       </div>
        //     ) : (
        //       markup
        //     );
        //   },
        // }}
        kindRenderers={{
          boolean: ({ field: f, controlProps: p }) => {
            const markup = (
              <Switch
                name={p.name}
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
          },
        }}
        submitLabel="Save Sample"
      />
    </Page>
  );
}
```

---

## Schema Driven

The core feature of **`FormBuilder`** is to use a schema-driven approach (using Zod) to the dealing with forms.
**`FormBuilder`** does all the core aspects of a form:

1. **Core features of schema-driven approach**:
   - Rendering of form elements
   - Input validation
   - Submission handling

2. **Type safety in `FormBuilder` props**:

   While the form gets rendered and validated, tweaks to the way the form renders or behaves can be done by passing props to `FormBuilder`. These props depend on accurate values passed to them. Schema-driven approach ensures there is type-safety in `FormBuilder` props, for better Developer experience.

Things to keep in mind while writing a Zod schema for **`FormBuilder`**:

1. Make sure to have the `.default()` declarations at the end of a zod declaration for it to work properly, like so:

   ```tsx
   const schema = z.object({
     first_name: z.string().min(2).max(100).default(""),
     middle_name: z.string().max(100).optional().default(""),
     last_name: z.string().min(2).max(100).default(""),
     date_of_birth: z.coerce.date().default(new Date("1991-09-11")),
     email: z.string().email().optional().default(""),
     phone: z.string().refine(validator.isMobilePhone).default(""),
   });
   ```

2. `ZodDiscriminatedUnion` works out of the box. It delivers conditional rendering without fuss.

---

## Custom Rendering

Rendering of form elements is set at two levels:

1. Global level, provided by `FormProvider`.
2. Component level, provided by each individual `FormBuilder` component, specific to the particular form.

The rendering of form elements occurs in the following order:

1. **FieldRenderer**: A `FieldRenderer` supplied by the `fieldRenderer` prop at the component level. Since this is field specific, setting `fieldRenderers` for specific fields, overrides form elements for that field.
2. **Widget**: If a `widget` is specified in the `fieldProps` prop at the component level, usually along with Widg

**Precedence of rendering**:

1. FieldRenderer
2. Widget
3. KindRenderer
4. Default

---

## Widget Registry

The `defaultWidgetRegistry` is a centralized widget registry loads some default form components into Widgets. It is extensible and developers can register their own widgets for use with forms built with `FormBuilder` via a `FormBuilderProvider` that takes in a `initialRegistry` prop.

The need for this widget registry is to cater to complex components in a form that require custom requirements. A few examples are:

**Custom drop downs**

- Drop down that is loaded with options fetched from an API.
- Customized display of options (maybe you fetched an array of strings and want to combine the fields to create the display item in the drop downs).
- Async Loading state (show a spinner or custom content until data loads).
- Two dropdowns where the value of one, depends on the value selected in the other.
- Two dropdowns where the display status (hidden, readonly, required) of one, depends on the value selected in the other.
- Programmatic execution of WHEN to fetch data.
- Virtualization - Load more data when you scroll down the available options.

---

## Conditional Rendering

### Objects

#### Approach 1: Use a Flat Schema and flatten nested fields

The most basic approach is, you can get around basic objects by creating a flat schema and then using the onSubmit handler to normalize the data before submission. This works without any custom work, all you do is write the schema in a flat format.

To illustrate:

**Object you want to submit**:

```ts
interface SubmissionEntity {
  first_name: string;
  last_name: string:
  address: {
    street: string;
    city: string;
    state: string;
    country: string
  }
}
```

**Schema you write**:

```tsx
export const entitySchemaFlattened = z.object({
  first_name: z.string().min(2).max(100).default(""),
  last_name: z.string().min(2).max(100).default(""),
  street: z.string().min(6).max(100).default(""),
  city: z.string().min(2).max(100).default(""),
  state: z.string().min(2).max(100).default(""),
  country: z.string().min(2).max(100).default(""),
});
```

**Handling via an `onSubmit` handler**:

```tsx
export const NewFormSubmission = () => {
  return (
    <FormBuilder
      schema={entitySchemaFlattened}
      submitLabel="Add Entity"
      onSubmit={async (data) => {
        try {
          const requestBody = {
            first_name: data.first_name,
            last_name: data.last_name,
            address: {
              street: data.street,
              city: data.city;
              state: data.state;
              country: data.country
            }
          }
          const { data, error} = await handleSubmit(requestBody)
          // .... and so on
        } catch (e) {}
      }}
    />
  );
};
```

---

## Form Styling and Layout

## Dates

### Single Date

By default `z.date()` is rendered by **`FormBuilder`** using **`SingleDatePicker`**. By default, it allows setting a single date (not date-time).
Comes handy for things like:

- birthday,
- date of death,
- joining date, etc.

Take a look at the following schema. To get a single date working with `FormBuilder`, you must ensure not to provide dates that would be considered valid.

Valid dates are:

- The argument to `new Date()` constructor is to be in ISO 8601 Date Format (`YYYY-MM-DD` or `YYYYMMDD`).
  - E.g.:
    - `new Date("2026-02-25")`
    - `new Date("20260228")`
    - `new Date()`

> **Note**: Not to be confused with what JavaScript prints to the console which maybe ISO formatted string.

```tsx
export const userSchema = z.object({
  first_name: z.string().min(2).max(100).default(""),
  middle_name: z.string().min(2).max(100).optional().default(""),
  last_name: z.string().min(2).max(100).default(""),
  // Can omit coerce and directly use z.date(),
  // Why coerce: “If the input is not already a Date, try to convert it into one before validating.”
  // Roughly equivalent to: z.preprocess((val) => new Date(val as any), z.date())
  date_of_birth: z.coerce.date().default(new Date("2026-02-25")),
});
```

---

## Single Date-Time
