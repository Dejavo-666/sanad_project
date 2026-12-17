import type { ExtractedPage } from './extract';

export const TARGET_CHUNK_CHARS = 1_200;
export const CHUNK_OVERLAP_CHARS = 150;
export const MAX_PAGES_PER_CHUNK = 2;

export type DocumentChunkDraft = {
  pageFrom: number;
  pageTo: number;
  section: string | null;
  text: string;
};

export type ChunkOptions = {
  targetChars?: number;
  overlapChars?: number;
  maxPagesPerChunk?: number;
};

type AtomicBlock = {
  page: number;
  text: string;
  heading: string | null;
  isTableRow: boolean;
};

const MARKDOWN_HEADING_REGEX = /^#{1,6}\s+(.+)$/;
const NUMBERED_HEADING_REGEX =
  /^(?:(?:chapter|section|part)\s+\d+|\d+(?:\.\d+){0,3})[\s.:–-]+(.+)$/i;
const ALL_CAPS_HEADING_REGEX = /^[A-Z0-9][A-Z0-9\s/&-]{2,78}$/;

function detectHeading(
  line: string,
  hasFollowingBody: boolean,
  isStandaloneParagraph = false,
): string | null {
  const trimmed = line.trim();
  if (trimmed.length === 0 || trimmed.length > 100) {
    return null;
  }

  const mdMatch = MARKDOWN_HEADING_REGEX.exec(trimmed);
  if (mdMatch?.[1]) {
    return mdMatch[1].trim();
  }

  if (trimmed.includes(' | ')) {
    return null;
  }

  if (
    NUMBERED_HEADING_REGEX.test(trimmed) &&
    !/[.?!؟،,;:]$/.test(trimmed) &&
    trimmed.length <= 90
  ) {
    return trimmed;
  }

  if (
    hasFollowingBody &&
    ALL_CAPS_HEADING_REGEX.test(trimmed) &&
    /[A-Z]{3}/.test(trimmed)
  ) {
    return trimmed;
  }

  if (
    isStandaloneParagraph &&
    hasFollowingBody &&
    trimmed.length >= 3 &&
    trimmed.length <= 80 &&
    !/[.?!؟،,;:]$/.test(trimmed) &&
    !/^[-•*]\s/.test(trimmed)
  ) {
    return trimmed;
  }

  return null;
}

function isTableRowLine(line: string): boolean {
  return line.includes(' | ');
}

function splitLongParagraph(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) {
    return [text];
  }

  const parts: string[] = [];
  let remaining = text.trim();

  while (remaining.length > maxChars) {
    const window = remaining.slice(0, maxChars);

    // Prefer sentence boundary in the second half of the window.
    let splitAt = -1;
    const minBreak = Math.floor(maxChars * 0.45);
    for (let i = window.length - 1; i >= minBreak; i -= 1) {
      const ch = window[i];
      const next = window[i + 1];
      if (
        (ch === '.' || ch === '!' || ch === '?' || ch === '؟' || ch === '؛') &&
        (next === undefined || /\s/.test(next))
      ) {
        splitAt = i + 1;
        break;
      }
    }

    // Fall back to word boundary.
    if (splitAt === -1) {
      const lastSpace = window.lastIndexOf(' ');
      if (lastSpace >= minBreak) {
        splitAt = lastSpace;
      } else {
        splitAt = maxChars;
      }
    }

    const head = remaining.slice(0, splitAt).trim();
    if (head.length > 0) {
      parts.push(head);
    }
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining.length > 0) {
    parts.push(remaining);
  }
  return parts;
}

function pageToBlocks(page: ExtractedPage, targetChars: number): AtomicBlock[] {
  const rawParagraphs = page.text
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const blocks: AtomicBlock[] = [];

  for (let pIdx = 0; pIdx < rawParagraphs.length; pIdx += 1) {
    const para = rawParagraphs[pIdx]!;
    const lines = para
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      continue;
    }

    // Separate headings and table rows from prose lines so headings update
    // section tracking accurately and table rows are never split mid-row.
    let proseBuffer: string[] = [];

    const flushProse = () => {
      if (proseBuffer.length === 0) {
        return;
      }
      const joined = proseBuffer.join('\n');
      proseBuffer = [];
      for (const piece of splitLongParagraph(joined, targetChars)) {
        blocks.push({
          page: page.page,
          text: piece,
          heading: null,
          isTableRow: false,
        });
      }
    };

    for (let lIdx = 0; lIdx < lines.length; lIdx += 1) {
      const line = lines[lIdx]!;
      const hasFollowingBody =
        lIdx < lines.length - 1 || pIdx < rawParagraphs.length - 1;

      if (isTableRowLine(line)) {
        flushProse();
        blocks.push({
          page: page.page,
          text: line,
          heading: null,
          isTableRow: true,
        });
        continue;
      }

      const heading = detectHeading(
        line,
        hasFollowingBody,
        lines.length === 1,
      );
      if (heading !== null) {
        flushProse();
        blocks.push({
          page: page.page,
          text: heading,
          heading,
          isTableRow: false,
        });
        continue;
      }

      proseBuffer.push(line);
    }

    flushProse();
  }

  return blocks;
}

type OverlapSeed = {
  text: string;
  page: number;
  isTableRow: boolean;
};

function computeOverlapSeed(
  entries: readonly { text: string; page: number; isTableRow: boolean }[],
  overlapChars: number,
): OverlapSeed | null {
  if (overlapChars <= 0 || entries.length === 0) {
    return null;
  }

  const lastEntry = entries[entries.length - 1]!;
  // Keep table rows whole in overlap: include the full last row only if it fits cleanly.
  if (lastEntry.isTableRow) {
    if (lastEntry.text.length <= overlapChars * 2) {
      return {
        text: lastEntry.text,
        page: lastEntry.page,
        isTableRow: true,
      };
    }
    return null;
  }

  const samePageTail = entries
    .filter((entry) => entry.page === lastEntry.page && !entry.isTableRow)
    .map((entry) => entry.text)
    .join('\n\n');

  if (samePageTail.length === 0) {
    return null;
  }
  if (samePageTail.length <= overlapChars) {
    return {
      text: samePageTail,
      page: lastEntry.page,
      isTableRow: false,
    };
  }

  const sliceStart = samePageTail.length - overlapChars;
  const nextSpace = samePageTail.indexOf(' ', sliceStart);
  const start =
    nextSpace >= 0 && nextSpace - sliceStart < Math.floor(overlapChars * 0.4)
      ? nextSpace + 1
      : sliceStart;
  const tail = samePageTail.slice(start).trim();
  if (tail.length === 0) {
    return null;
  }

  return {
    text: tail,
    page: lastEntry.page,
    isTableRow: false,
  };
}

export function chunkPages(
  pages: readonly ExtractedPage[],
  options: ChunkOptions = {},
): DocumentChunkDraft[] {
  const targetChars = Math.max(200, options.targetChars ?? TARGET_CHUNK_CHARS);
  const overlapChars = Math.max(0, options.overlapChars ?? CHUNK_OVERLAP_CHARS);
  const maxPagesPerChunk = Math.max(
    1,
    options.maxPagesPerChunk ?? MAX_PAGES_PER_CHUNK,
  );

  const allBlocks: AtomicBlock[] = [];
  for (const page of pages) {
    if (page.text.trim().length === 0) {
      continue;
    }
    allBlocks.push(...pageToBlocks(page, targetChars));
  }

  if (allBlocks.length === 0) {
    return [];
  }

  const chunks: DocumentChunkDraft[] = [];
  let currentSection: string | null = null;
  let currentChunkSection: string | null = null;
  let currentEntries: { text: string; page: number; isTableRow: boolean }[] = [];
  let currentLength = 0;

  const currentPageRange = (): { pageFrom: number; pageTo: number } | null => {
    if (currentEntries.length === 0) {
      return null;
    }
    let minPage = currentEntries[0]!.page;
    let maxPage = currentEntries[0]!.page;
    for (const entry of currentEntries) {
      if (entry.page < minPage) minPage = entry.page;
      if (entry.page > maxPage) maxPage = entry.page;
    }
    return { pageFrom: minPage, pageTo: maxPage };
  };

  const joinEntries = (
    entries: readonly { text: string; isTableRow: boolean }[],
  ): string => {
    let out = '';
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i]!;
      if (i > 0) {
        const prev = entries[i - 1]!;
        out += prev.isTableRow && entry.isTableRow ? '\n' : '\n\n';
      }
      out += entry.text;
    }
    return out.trim();
  };

  const flushChunk = (
    nextBlockPage: number | null,
    carryOverlap: boolean,
  ): void => {
    if (currentEntries.length === 0) {
      return;
    }
    const range = currentPageRange();
    if (!range) {
      return;
    }

    const text = joinEntries(currentEntries);
    if (text.length > 0) {
      chunks.push({
        pageFrom: range.pageFrom,
        pageTo: range.pageTo,
        section: currentChunkSection,
        text,
      });
    }

    const overlap =
      carryOverlap && nextBlockPage !== null
        ? computeOverlapSeed(currentEntries, overlapChars)
        : null;

    currentEntries = [];
    currentLength = 0;
    currentChunkSection = currentSection;

    if (
      overlap &&
      nextBlockPage !== null &&
      nextBlockPage - overlap.page < maxPagesPerChunk
    ) {
      currentEntries.push(overlap);
      currentLength = overlap.text.length;
    }
  };

  for (const block of allBlocks) {
    const range = currentPageRange();

    // Start a fresh chunk when a new heading arrives on a later page or after substantial text.
    if (block.heading !== null) {
      if (
        currentEntries.length > 0 &&
        (range === null ||
          block.page > range.pageTo ||
          currentLength >= Math.floor(targetChars * 0.4))
      ) {
        flushChunk(block.page, false);
      }
      currentSection = block.heading;
      if (currentEntries.length === 0) {
        currentChunkSection = currentSection;
      }
    }

    // Never allow a single chunk to span more than maxPagesPerChunk (2) pages.
    const updatedRange = currentPageRange();
    if (
      updatedRange !== null &&
      block.page - updatedRange.pageFrom >= maxPagesPerChunk
    ) {
      flushChunk(block.page, true);
    }

    // Cut at paragraph / table-row boundaries once adding this block exceeds targetChars.
    const separatorLen =
      currentEntries.length === 0
        ? 0
        : currentEntries[currentEntries.length - 1]!.isTableRow &&
            block.isTableRow
          ? 1
          : 2;

    if (
      currentEntries.length > 0 &&
      currentLength + separatorLen + block.text.length > targetChars
    ) {
      flushChunk(block.page, true);
    }

    if (currentEntries.length === 0) {
      currentChunkSection = currentSection;
    }

    const sep =
      currentEntries.length === 0
        ? 0
        : currentEntries[currentEntries.length - 1]!.isTableRow &&
            block.isTableRow
          ? 1
          : 2;
    currentEntries.push({
      text: block.text,
      page: block.page,
      isTableRow: block.isTableRow,
    });
    currentLength += sep + block.text.length;
  }

  flushChunk(null, false);
  return chunks;
}
