import type { AnchorHTMLAttributes, ComponentProps, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import {
  getButtonClasses,
  type ButtonSize,
  type ButtonVariant,
} from './button';

type SharedLinkButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
};

export type InternalLinkButtonProps = SharedLinkButtonProps &
  Omit<ComponentProps<typeof Link>, 'className' | 'children'> & {
    external?: false;
  };

export type ExternalLinkButtonProps = SharedLinkButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    external: true;
    href: string;
  };

export type LinkButtonProps = InternalLinkButtonProps | ExternalLinkButtonProps;

export function LinkButton(props: LinkButtonProps) {
  if (props.external) {
    const {
      external: _external,
      variant = 'secondary',
      size = 'md',
      fullWidth = false,
      className,
      children,
      rel,
      target,
      ...rest
    } = props;
    void _external;

    return (
      <a
        rel={rel ?? 'noopener noreferrer'}
        target={target ?? '_blank'}
        className={getButtonClasses({ variant, size, fullWidth, className })}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const {
    external: _external,
    variant = 'secondary',
    size = 'md',
    fullWidth = false,
    className,
    children,
    ...rest
  } = props;
  void _external;

  return (
    <Link
      className={getButtonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </Link>
  );
}
