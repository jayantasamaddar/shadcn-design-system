import { Button, cn } from "@workspace/ui";

export type ActionItem = {
  key: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: "ghost" | "destructive" | "secondary" | "default";
  className?: string;
};

type ActionButtonsGroupProps = {
  actions: ActionItem[];
  className?: string;
};

export function ActionButtonsGroup({
  actions,
  className,
}: ActionButtonsGroupProps) {
  return (
    <div
      className={cn(
        "absolute top-4 right-4 flex items-center gap-1 rounded-md border bg-background/80 p-1 shadow-sm backdrop-blur",
        className,
      )}
    >
      {actions.map((action) => (
        <Button
          key={action.key}
          type="button"
          size="icon"
          variant={action.variant ?? "ghost"}
          disabled={action.disabled}
          onClick={action.onClick}
          className={action.className}
        >
          {action.icon}
        </Button>
      ))}
    </div>
  );
}
