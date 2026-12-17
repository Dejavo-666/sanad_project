import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type TechProps = {
  children: ReactNode;
  mono?: boolean;
  className?: string;
};

export function Tech({ children, mono = false, className }: TechProps) {
  return (
    <bdi dir="ltr" className={cn(mono && 'font-mono', className)}>
      {children}
    </bdi>
  );
}
