import * as React from 'react';
import { cn } from '../lib';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  MinusCircle,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';

type ChipVariant = 'default' | 'info' | 'warning' | 'success' | 'danger' | 'disabled';

const variantIcons: Record<Exclude<ChipVariant, 'default'>, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
  danger: ShieldAlert,
  disabled: MinusCircle,
};

const chipVariants = cva(
  'inline-flex items-center gap-1 rounded-xl border px-2.5 py-0.5 text-[10px] font-medium transition-colors whitespace-nowrap shrink-0 [&>svg]:size-3.5',
  {
    variants: {
      variant: {
        default:
          'border-zinc-300 bg-transparent text-zinc-900 dark:border-zinc-700 dark:text-zinc-100',

        info: 'border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300',

        warning:
          'border-amber-200 bg-amber-100 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300',

        success:
          'border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300',

        danger:
          'border-red-200 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300',

        disabled:
          'border-zinc-200 bg-zinc-100 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400',
      },
      subtle: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'info',
        subtle: true,
        className:
          'border-transparent bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
      },
      {
        variant: 'warning',
        subtle: true,
        className:
          'border-transparent bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
      },
      {
        variant: 'success',
        subtle: true,
        className:
          'border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
      },
      {
        variant: 'danger',
        subtle: true,
        className: 'border-transparent bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300',
      },
      {
        variant: 'disabled',
        subtle: true,
        className:
          'border-transparent bg-zinc-100/60 text-zinc-500 dark:bg-zinc-900/50 dark:text-zinc-400',
      },
    ],

    defaultVariants: {
      variant: 'default',
      subtle: false,
    },
  },
);

function hexToRgb(hex: string) {
  const sanitized = hex.replace('#', '');

  const normalized =
    sanitized.length === 3
      ? sanitized
          .split('')
          .map((c) => c + c)
          .join('')
      : sanitized;

  const bigint = Number.parseInt(normalized, 16);

  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function getLuminance(r: number, g: number, b: number) {
  const a = [r, g, b].map((v) => {
    v /= 255;

    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * a[0]! + 0.7152 * a[1]! + 0.0722 * a[2]!;
}

function getReadableTextColor(background: string) {
  try {
    const { r, g, b } = hexToRgb(background);
    const luminance = getLuminance(r, g, b);

    return luminance > 0.5 ? '#111111' : '#ffffff';
  } catch {
    return '#ffffff';
  }
}

function withOpacity(hex: string, opacity: number) {
  const sanitized = hex.replace('#', '');

  const normalized =
    sanitized.length === 3
      ? sanitized
          .split('')
          .map((c) => c + c)
          .join('')
      : sanitized;

  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');

  return `#${normalized}${alpha}`;
}

export interface ChipProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof chipVariants> {
  showIcon?: boolean;
  icon?: React.ReactNode;
  color?: string;
}

function Chip({
  className,
  variant = 'default',
  subtle = false,
  showIcon,
  icon,
  color,
  style,
  children,
  ...props
}: ChipProps) {
  const DefaultIcon = variant !== 'default' ? variantIcons[variant!] : undefined;

  const computedIcon =
    icon ?? (showIcon && DefaultIcon ? <DefaultIcon className="shrink-0" /> : null);

  const customStyle: React.CSSProperties = {};

  if (color) {
    const textColor = getReadableTextColor(color);

    customStyle.backgroundColor = subtle ? withOpacity(color, 0.12) : color;

    customStyle.color = subtle ? color : textColor;

    customStyle.borderColor = subtle ? 'transparent' : color;
  }

  return (
    <div
      className={cn(
        chipVariants({
          variant,
          subtle: color ? false : subtle,
        }),
        className,
      )}
      style={{
        ...customStyle,
        ...style,
      }}
      {...props}
    >
      {computedIcon}

      <span>{children}</span>
    </div>
  );
}

export { Chip, chipVariants };
