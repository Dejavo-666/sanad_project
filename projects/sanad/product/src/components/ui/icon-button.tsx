import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  getButtonClasses,
  type ButtonSize,
  type ButtonVariant,
} from './button';

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-11 w-11 min-h-11 min-w-11 p-0',
  lg: 'h-[52px] w-[52px] min-h-[52px] min-w-[52px] p-0',
};

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'children'
> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

export function IconButton({
  label,
  variant = 'quiet',
  size = 'md',
  loading = false,
  type = 'button',
  disabled,
  className,
  children,
  ref,
  ...props
}: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        getButtonClasses({ variant, size }),
        ICON_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex items-center justify-center',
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
