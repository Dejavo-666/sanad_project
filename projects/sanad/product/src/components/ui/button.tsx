import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'action'
  | 'primary'
  | 'secondary'
  | 'quiet'
  | 'danger';

export type ButtonSize = 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  action:
    'border-transparent bg-action text-on-solid hover:bg-action-hover disabled:bg-muted',
  primary:
    'border-transparent bg-primary text-on-solid hover:bg-primary-hover disabled:bg-muted',
  secondary:
    'border-line bg-card text-ink hover:border-primary hover:bg-primary-soft hover:text-primary disabled:bg-page disabled:text-muted',
  quiet:
    'border-transparent bg-transparent text-ink hover:bg-primary-soft hover:text-primary disabled:text-muted',
  danger:
    'border-transparent bg-danger text-on-solid hover:bg-danger-hover disabled:bg-muted',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-11 px-4 py-2 text-sm',
  lg: 'min-h-[52px] px-5 py-3 text-base',
};

export function getButtonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}): string {
  return cn(
    'relative inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border font-medium transition-colors duration-150 select-none disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && 'w-full',
    className,
  );
}

export type ButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  className,
  children,
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={getButtonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      <span
        className={cn(
          'inline-flex min-w-0 items-center justify-center gap-2',
          loading && 'opacity-0',
        )}
      >
        {children}
      </span>
      {loading ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 inline-flex items-center justify-center"
        >
          <LoaderCircle className="h-5 w-5 animate-spin" />
        </span>
      ) : null}
    </button>
  );
}
