import { XCircle } from "lucide-react";
import { Badge } from "./badge";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@workspace/ui/lib";

/**
 * Variants for the multi-select component to handle different styles.
 * Uses class-variance-authority (cva) to define different styles based on "variant" prop.
 */
const tagVariants = cva("m-1 transition-all duration-300 ease-in-out", {
  variants: {
    variant: {
      default: "border-foreground/10 text-foreground bg-card hover:bg-card/80",
      secondary:
        "border-foreground/10 bg-secondary text-secondary-foreground hover:bg-secondary/80",
      destructive:
        "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
      inverted: "inverted",
    },
    badgeAnimation: {
      bounce: "hover:-translate-y-1 hover:scale-110",
      pulse: "hover:animate-pulse",
      wiggle: "hover:animate-wiggle",
      fade: "hover:opacity-80",
      slide: "hover:translate-x-1",
      none: "",
    },
  },
  defaultVariants: {
    variant: "default",
    badgeAnimation: "bounce",
  },
});

export interface TagProps
  extends Omit<
      React.ButtonHTMLAttributes<HTMLButtonElement>,
      "animationConfig"
    >,
    VariantProps<typeof tagVariants> {
  /** Icon for the tag */
  icon?: React.ComponentType<{ className?: string }>;
  /** Custom icon color */
  iconColor?: string;
  /** SHow only icon */
  iconOnly?: boolean;
  /** The text to display for the tag. */
  label: string;
  /** Handler to invoke when tag is clicked. */
  onClick?(): void;
  /** Handler to invoke when tag is removed. When passed, shows a close button. */
  onRemove?(): void;
}

export const Tag = ({
  variant,
  icon: IconComponent,
  iconColor,
  iconOnly,
  label,
  onRemove,
}: TagProps) => {
  return (
    <Badge
      className={cn(
        //   getBadgeAnimationClass(),
        tagVariants({ variant }),
        //   customStyle?.gradient && "text-white border-transparent",
        //   responsiveSettings.compactMode && "text-xs px-1.5 py-0.5",
        //   screenSize === "mobile" && "max-w-[120px] truncate",
        //   singleLine && "shrink-0 whitespace-nowrap",
        "[&>svg]:pointer-events-auto"
      )}
      // style={{
      //   ...badgeStyle,
      //   animationDuration: `${animationConfig?.duration || animation}s`,
      //   animationDelay: `${animationConfig?.delay || 0}s`,
      // }}
    >
      {IconComponent && (
        <IconComponent
          className={cn("h-4 w-4 mr-2")}
          {...(iconColor && {
            style: { color: iconColor },
          })}
        />
      )}
      {!iconOnly && <span className={cn("truncate")}>{label}</span>}
      <div
        role="button"
        tabIndex={0}
        onClick={(event) => {
          event.stopPropagation();
          onRemove?.();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            onRemove?.();
          }
        }}
        aria-label={`Remove ${label}`}
        className="ml-2 h-4 w-4 cursor-pointer hover:bg-white/20 rounded-sm p-0.5 -m-0.5 focus:outline-none focus:ring-1 focus:ring-white/50"
      >
        <XCircle className={cn("h-2.5 w-2.5 md:h-3 md:w-3")} />
      </div>
    </Badge>
  );
};
