import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type RichTextProps = {
  text: string;
  renderToken?: (token: string) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

type RichBlock =
  | { type: 'paragraph'; lines: string[] }
  | { type: 'list'; items: string[] };

function parseBlocks(raw: string): RichBlock[] {
  const normalized = raw.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const blocks: RichBlock[] = [];

  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', lines: paragraphLines });
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  for (const line of lines) {
    if (line.trim().length === 0) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith('- ')) {
      flushParagraph();
      listItems.push(line.slice(2));
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

function findBoldClose(text: string, start: number): number {
  let i = start;
  while (i < text.length - 1) {
    if (text[i] === '{' && text[i + 1] === '{') {
      const tokenClose = text.indexOf('}}', i + 2);
      if (tokenClose !== -1) {
        i = tokenClose + 2;
        continue;
      }
    }
    if (text[i] === '*' && text[i + 1] === '*') {
      return i;
    }
    i += 1;
  }
  return -1;
}

function parseInline(
  input: string,
  renderToken: ((token: string) => ReactNode) | undefined,
  allowBold: boolean,
  keyPrefix: string,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let buffer = '';
  let i = 0;
  let part = 0;

  const flushBuffer = () => {
    if (buffer.length > 0) {
      nodes.push(buffer);
      buffer = '';
    }
  };

  while (i < input.length) {
    if (input[i] === '{' && input[i + 1] === '{') {
      const closeIdx = input.indexOf('}}', i + 2);
      if (closeIdx !== -1) {
        const token = input.slice(i + 2, closeIdx);
        const validToken =
          token.length > 0 &&
          !token.includes('{') &&
          !token.includes('}') &&
          !token.includes('\n');

        if (validToken) {
          const rendered = renderToken ? renderToken(token) : undefined;
          if (rendered !== undefined) {
            flushBuffer();
            part += 1;
            nodes.push(
              <Fragment key={`${keyPrefix}-tok-${part}`}>{rendered}</Fragment>,
            );
            i = closeIdx + 2;
            continue;
          }
        }
      }
      buffer += '{{';
      i += 2;
      continue;
    }

    if (allowBold && input[i] === '*' && input[i + 1] === '*') {
      const closeIdx = findBoldClose(input, i + 2);
      if (closeIdx > i + 2) {
        flushBuffer();
        part += 1;
        const inner = input.slice(i + 2, closeIdx);
        nodes.push(
          <strong
            key={`${keyPrefix}-b-${part}`}
            className="font-semibold text-ink"
          >
            {parseInline(inner, renderToken, false, `${keyPrefix}-b-${part}`)}
          </strong>,
        );
        i = closeIdx + 2;
        continue;
      }
      buffer += '**';
      i += 2;
      continue;
    }

    buffer += input[i] ?? '';
    i += 1;
  }

  flushBuffer();
  return nodes;
}

export function RichText({
  text,
  renderToken,
  className,
  style,
}: RichTextProps) {
  const blocks = parseBlocks(text);
  if (blocks.length === 0) {
    return null;
  }

  return (
    <div
      className={cn('space-y-3 text-start text-base text-ink', className)}
      style={style}
    >
      {blocks.map((block, blockIndex) => {
        if (block.type === 'list') {
          return (
            <ul
              key={`list-${blockIndex}`}
              className="list-disc space-y-1.5 ps-5"
            >
              {block.items.map((item, itemIndex) => (
                <li key={`item-${blockIndex}-${itemIndex}`}>
                  {parseInline(
                    item,
                    renderToken,
                    true,
                    `li-${blockIndex}-${itemIndex}`,
                  )}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={`p-${blockIndex}`}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={`line-${blockIndex}-${lineIndex}`}>
                {lineIndex > 0 ? <br /> : null}
                {parseInline(
                  line,
                  renderToken,
                  true,
                  `p-${blockIndex}-${lineIndex}`,
                )}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
