'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui';

export type SkillsPrintButtonProps = {
  label: string;
  testId?: string;
};

export function SkillsPrintButton({
  label,
  testId = 'print-button',
}: SkillsPrintButtonProps) {
  return (
    <Button
      variant="secondary"
      onClick={() => window.print()}
      data-testid={testId}
      className="print:hidden"
    >
      <Printer aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </Button>
  );
}
