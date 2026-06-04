import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { FieldKind } from "../types";

import { createWidgetRegistry } from "./defaults";
import type { WidgetComponent, WidgetRegistry } from "./types";

/**
 * Widget Registry
 * ---------------
 * WidgetsProvider contains a pluggable `initialRegistry` of type `WidgetRegistry` that can be set at runtime to provide context to the `FormBuilder`.
 * A `WidgetRegistry` is an object containing one or more widgets mapped against one or more `FieldKind`.
 *
 * Widgets
 * -------
 * Widgets are pluggable Form components that may represent any of the fields based on the `FieldKind`.
 * The idea is to provide a Bring-Your-Own UI to plug them in to replace the default form elements.
 * Multiple widgets can be registered against the same `FieldKind`.
 * These can be chosen on a per-field basis from the `fieldProps` prop in FormBuilder by setting the `fieldProps.widget` and `fieldProps.widgetProps`.
 */

/* --------------------------
   Global module-level fallback (optional)
   -------------------------- */
const globalRegistry: WidgetRegistry = createWidgetRegistry();

/** convenience: register on the global registry (simple apps) */
export function registerWidgetGlobal<K extends FieldKind, P = unknown>(
  kind: K,
  name: string,
  comp: WidgetComponent<K, P>,
) {
  globalRegistry[kind] = {
    ...(globalRegistry[kind] || {}),
    [name]: comp,
  };
}

/* --------------------------
   Context value shape
   -------------------------- */
type WidgetContextValue = {
  registry: WidgetRegistry;
  register: <K extends FieldKind, P = unknown>(
    kind: K,
    name: string,
    comp: WidgetComponent<K, P>,
  ) => void;
  unregister: (kind: FieldKind, name: string) => void;
  merge: (overrides?: WidgetRegistry) => WidgetRegistry;
};

const WidgetRegistryContext = createContext<WidgetContextValue | undefined>(
  undefined,
);

/* --------------------------
   Provider component (preferred)
   -------------------------- */
export const WidgetRegistryProvider: React.FC<{
  children: React.ReactNode;
  initialRegistry?: WidgetRegistry;
  // optional: if true, start seeded with globalRegistry values merged in
  seedFromGlobal?: boolean;
}> = ({ children, initialRegistry, seedFromGlobal = true }) => {
  // keep registry in state so dynamic register/unregister works and rerenders consumers
  const [registry, setRegistry] = useState<WidgetRegistry>(() => {
    if (initialRegistry)
      return createWidgetRegistry({ ...globalRegistry, ...initialRegistry });
    return seedFromGlobal
      ? createWidgetRegistry(globalRegistry)
      : createWidgetRegistry();
  });

  const register = useCallback(
    <K extends FieldKind, P = unknown>(
      kind: K,
      name: string,
      comp: WidgetComponent<K, P>,
    ) => {
      setRegistry((prev) => ({
        ...prev,
        [kind]: {
          ...(prev[kind] || {}),
          [name]: comp as any,
        },
      }));
    },
    [],
  );

  const unregister = useCallback((kind: FieldKind, name: string) => {
    setRegistry((prev) => {
      if (!prev[kind] || !(name in (prev[kind] as Record<string, any>)))
        return prev;
      const copy = { ...(prev[kind] as Record<string, any>) };
      delete copy[name];
      return { ...prev, [kind]: copy };
    });
  }, []);

  const merge = useCallback(
    (overrides?: WidgetRegistry) => {
      if (!overrides) return registry;
      const merged: WidgetRegistry = { ...registry };
      (Object.keys(overrides) as FieldKind[]).forEach((k) => {
        merged[k] = { ...(registry[k] || {}), ...(overrides[k] || {}) } as any;
      });
      return merged;
    },
    [registry],
  );

  const ctx = useMemo(
    () => ({ registry, register, unregister, merge }),
    [registry, register, unregister, merge],
  );

  return (
    <WidgetRegistryContext.Provider value={ctx}>
      {children}
    </WidgetRegistryContext.Provider>
  );
};

/* --------------------------
   Hook for consumers (FormBuilder)
   -------------------------- */
export function useWidgetRegistry(): WidgetContextValue {
  const ctx = useContext(WidgetRegistryContext);
  if (!ctx) {
    // strict enforcement: throw so provider must be present
    // OR: console.warn and return a fallback that uses globalRegistry
    throw new Error(
      "WidgetRegistryProvider not found. Wrap your app with <WidgetRegistryProvider>.",
    );
    // if you want fallback behavior instead:
    // return {
    //   registry: globalRegistry,
    //   register: (k, n, c) => { globalRegistry[k] = { ...(globalRegistry[k] || {}), [n]: c as any } },
    //   unregister: (k, n) => { if (globalRegistry[k]) delete globalRegistry[k]![n]; },
    //   merge: (overrides) => { const merged = {...globalRegistry}; if (!overrides) return merged; (Object.keys(overrides) as FieldKind[]).forEach(k => merged[k] = {...merged[k], ...overrides[k]}); return merged; }
    // };
  }
  return ctx;
}
