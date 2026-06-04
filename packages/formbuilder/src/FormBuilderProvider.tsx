import { defaultWidgetsRegistry, WidgetRegistry, WidgetRegistryProvider } from './widgets';

export function FormBuilderProvider({
  children,
  initialRegistry = defaultWidgetsRegistry,
  seedFromGlobal = true,
}: {
  children: React.ReactNode;
  initialRegistry?: WidgetRegistry;
  // optional: if true, start seeded with globalRegistry values merged in
  seedFromGlobal?: boolean;
}) {
  return (
    <WidgetRegistryProvider initialRegistry={initialRegistry} seedFromGlobal={seedFromGlobal}>
      {children}
    </WidgetRegistryProvider>
  );
}
