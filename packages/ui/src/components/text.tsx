import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@workspace/ui/lib";

// 1. Text variants (sizes)
const textVariants = cva("", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      base: "text-base",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
      "3xl": "text-3xl",
      "4xl": "text-4xl",
      "5xl": "text-5xl",
    },
  },
  defaultVariants: {
    size: "base",
  },
});

// 1. Allowed tags
type TextTag = "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

// Correct DOM element types for each tag
type TextElementMap = {
  p: HTMLParagraphElement;
  h1: HTMLHeadingElement;
  h2: HTMLHeadingElement;
  h3: HTMLHeadingElement;
  h4: HTMLHeadingElement;
  h5: HTMLHeadingElement;
  h6: HTMLHeadingElement;
};

// 2. Polymorphic props
type TextProps<T extends TextTag> = React.ComponentPropsWithoutRef<T> &
  VariantProps<typeof textVariants> & {
    as?: T;
    className?: string;
    children?: React.ReactNode;
  };

// Mapping from tag to default size
const defaultSizeForTag: Record<
  TextTag,
  VariantProps<typeof textVariants>["size"]
> = {
  h1: "5xl",
  h2: "4xl",
  h3: "3xl",
  h4: "2xl",
  h5: "xl",
  h6: "lg",
  p: "base",
};

// 3. Component
const Text = React.forwardRef(
  <T extends TextTag = "p">(
    { as, size, className, children, ...props }: TextProps<T>,
    ref?: React.Ref<TextElementMap[T]>
  ) => {
    const Component: React.ElementType = as || "p";
    const computedSize: VariantProps<typeof textVariants>["size"] =
      size ?? defaultSizeForTag[Component as TextTag] ?? "base";

    return (
      <Component
        ref={ref}
        className={cn(textVariants({ size: computedSize }), className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Text.displayName = "Text";

export { Text, textVariants };
