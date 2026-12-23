'use client';

import { useState } from 'react';
import { Field, Textarea } from '@/components/ui';

/**
 * A list edited as text, one item on each line. The typed text is kept as it
 * is, so a new empty line stays while somebody is still writing.
 */
export function LinesField({
  label,
  hint,
  items,
  onChange,
  rows = 3,
}: {
  label: string;
  hint?: string;
  items: string[];
  onChange: (next: string[]) => void;
  rows?: number;
}) {
  const [text, setText] = useState(() => items.join('\n'));
  return (
    <Field label={label} hint={hint}>
      <Textarea
        value={text}
        rows={rows}
        onChange={(event) => {
          setText(event.target.value);
          onChange(
            event.target.value
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean),
          );
        }}
      />
    </Field>
  );
}
