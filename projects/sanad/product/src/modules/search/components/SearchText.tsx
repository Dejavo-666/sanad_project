'use client';

import { Fragment } from 'react';
import { Tech } from '@/components/ui';
import { extractModelCodes } from '../query';

type TextSegment = { text: string; code: boolean };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function splitModelCodeSegments(text: string): TextSegment[] {
  if (!text) return [];
  const codes = Array.from(new Set(extractModelCodes(text))).sort(
    (left, right) => right.length - left.length,
  );
  if (codes.length === 0) {
    return [{ text, code: false }];
  }
  const patterns = codes.map((code) =>
    Array.from(code)
      .map((character) => escapeRegExp(character))
      .join('[\\s._/-]{0,2}'),
  );
  const codePattern = new RegExp(
    String.raw`(?<![\p{L}\p{N}])(?:${patterns.join('|')})(?![\p{L}\p{N}])`,
    'giu',
  );
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(codePattern)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), code: false });
    }
    segments.push({ text: match[0], code: true });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), code: false });
  }
  return segments.length > 0 ? segments : [{ text, code: false }];
}

export function SearchText({ text }: { text: string }) {
  const segments = splitModelCodeSegments(text);
  return (
    <>
      {segments.map((segment, index) =>
        segment.code ? (
          <Tech key={`code-${index}`} mono>
            {segment.text}
          </Tech>
        ) : (
          <Fragment key={`text-${index}`}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}
