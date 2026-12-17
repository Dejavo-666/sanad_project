'use client';

export type SuggestionFramesProps = {
  blocks: readonly string[];
  titlePrefix: string;
};

export function SuggestionFrames({
  blocks,
  titlePrefix,
}: SuggestionFramesProps) {
  if (blocks.length === 0) {
    return null;
  }
  return (
    <div
      className="flex flex-col gap-2"
      data-testid="manual-search-suggestions-list"
    >
      {blocks.map((html, index) => (
        <iframe
          key={index}
          sandbox="allow-popups allow-popups-to-escape-sandbox"
          srcDoc={html}
          title={`${titlePrefix} ${index + 1}`}
          data-testid="manual-search-suggestions"
          className="h-48 w-full rounded-control border border-line bg-card"
        />
      ))}
    </div>
  );
}

export default SuggestionFrames;
