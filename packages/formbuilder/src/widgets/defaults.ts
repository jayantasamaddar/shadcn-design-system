/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  CountrySelectWidget,
  DateTimeWidget,
  EntitySelectWidget,
  MultiSelectWidget,
  TagEditorWidget,
} from './components';
import { SwitchWidget } from './components/SwitchWidget';
import type { WidgetRegistry } from './types';

export function createWidgetRegistry<T extends WidgetRegistry>(initial?: T): T {
  // shallow clone to avoid mutating caller object
  return { ...(initial || {}) } as T;
}

export function createWidgetProps<T extends Record<string, any>>(p: T) {
  return p;
}

export const defaultWidgetsRegistry = createWidgetRegistry({
  enum: {
    toggle: EntitySelectWidget,
    select: EntitySelectWidget,
    'entity-select': EntitySelectWidget,
    'country-select': CountrySelectWidget,
  },
  string: {
    'entity-select': EntitySelectWidget,
    'country-select': CountrySelectWidget,
  },
  array: {
    'tag-editor': TagEditorWidget,
    'multi-select': MultiSelectWidget,
  },
  boolean: {
    switch: SwitchWidget,
  },
  date: {
    datetime: DateTimeWidget,
  },
});

export type DefaultWidgetsRegistry = typeof defaultWidgetsRegistry;
// const enumWidgets: WidgetNamesForKind<typeof defaultWidgetsRegistry, "enum">
