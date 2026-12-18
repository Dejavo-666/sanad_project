'use client';

import { useMemo, useState } from 'react';
import { CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { Diagram } from '@/modules/visuals/components/Diagram';
import type { DiagramSpec } from '@/lib/diagram-spec';
import { diagramList, type DiagramListItem } from '../diagram-list';
import {
  assignLabel,
  createLabelAssignment,
  firstUnassignedPart,
  isLabelingCorrect,
  shuffleLabels,
} from '../practice';
import type { LabelPartAssignment } from '../practice';

export type InteractiveDiagramProps = {
  spec: DiagramSpec;
  heading: string;
  locale: LocaleCode;
  seed: string;
  blockKey: string;
};

function practiceItems(spec: DiagramSpec, list: ReturnType<typeof diagramList>): DiagramListItem[] {
  if (spec.type === 'compare') {
    return (
      list.sections.find((section) => section.side === 'right')?.items ??
      list.sections[0]?.items ??
      []
    );
  }
  return list.sections[0]?.items ?? [];
}

export function InteractiveDiagram({
  spec,
  heading,
  locale,
  seed,
  blockKey,
}: InteractiveDiagramProps) {
  const t = useTranslations('academy.lesson');
  const list = useMemo(() => diagramList(spec), [spec]);
  const [openPartId, setOpenPartId] = useState<string | null>(null);
  const [activePartId, setActivePartId] = useState<string | null>(null);
  const safeKey = blockKey.replace(/[^a-zA-Z0-9_-]/g, '-');

  const parts = practiceItems(spec, list);
  const shuffledLabels = useMemo(
    () => shuffleLabels(parts, seed, `label-practice:${blockKey}`),
    [parts, seed, blockKey],
  );
  const [assignment, setAssignment] = useState<LabelPartAssignment>(() =>
    createLabelAssignment(parts),
  );
  const [selectedPartId, setSelectedPartId] = useState<string | null>(
    parts[0]?.id ?? null,
  );
  const [labeledChecked, setLabeledChecked] = useState(false);

  const partById = new Map(parts.map((part) => [part.id, part]));
  const allLabeledCorrect = isLabelingCorrect(parts, assignment);

  const handleChooseLabel = (labelId: string) => {
    let target = selectedPartId ?? parts[0]?.id ?? null;
    if (!target) return;
    if (assignment[target]) {
      target = firstUnassignedPart(parts, assignment) ?? target;
    }
    const next = assignLabel(parts, assignment, target, labelId);
    setAssignment(next);
    setLabeledChecked(false);
    const nextUnassigned = firstUnassignedPart(parts, next);
    setSelectedPartId(nextUnassigned ?? target);
  };

  const handleResetLabels = () => {
    setAssignment(createLabelAssignment(parts));
    setSelectedPartId(parts[0]?.id ?? null);
    setLabeledChecked(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <Diagram
        spec={spec}
        heading={heading}
        locale={locale}
        highlightId={activePartId ?? undefined}
      />

      <div className="flex flex-col gap-2" data-testid="diagram-parts">
        {list.sections.map((section, sectionIndex) => (
          <div key={`${blockKey}-parts-${sectionIndex}`} className="flex flex-col gap-1.5">
            {section.side ? (
              <p className="text-sm font-semibold text-ink">
                {t(section.side === 'right' ? 'diagramRight' : 'diagramWrong')}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {section.items.map((item, itemIndex) => {
                const expanded = openPartId === item.id;
                // Use the position rather than the sanitized part id so two
                // ids such as "a:b" and "a-b" never share one DOM id.
                const partId = `${safeKey}-part-${sectionIndex}-${itemIndex}`;
                const panelId = `${safeKey}-note-${sectionIndex}-${itemIndex}`;
                return (
                  <button
                    key={item.id}
                    id={partId}
                    type="button"
                    data-testid={`diagram-part-${item.id}`}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => {
                      setOpenPartId(expanded ? null : item.id);
                      setActivePartId(item.id);
                    }}
                    className={cn(
                      'inline-flex min-h-11 max-w-full items-center whitespace-normal break-words rounded-control border px-3 py-2 text-start text-sm font-medium transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary',
                      expanded
                        ? 'border-primary bg-primary-soft text-primary'
                        : 'border-line bg-card text-ink hover:border-primary hover:bg-primary-soft',
                    )}
                  >
                    <span dir="auto">{item.label}</span>
                  </button>
                );
              })}
            </div>
            {section.items.map((item, itemIndex) => (
              <div
                key={`${blockKey}-note-panel-${item.id}`}
                id={`${safeKey}-note-${sectionIndex}-${itemIndex}`}
                hidden={openPartId !== item.id}
                role="region"
                aria-label={item.label}
                data-testid={`diagram-note-${item.id}`}
                className="rounded-control border border-primary/25 bg-primary-soft/40 p-3 text-sm text-ink"
              >
                <p dir="auto" className="break-words font-semibold">{item.label}</p>
                <p dir="auto" className="mt-1 break-words text-muted">{item.note ?? t('diagramNoNote')}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      {parts.length >= 2 ? (
        <div
          className="flex flex-col gap-3 rounded-card border border-line bg-page p-4"
          data-testid="label-parts"
        >
          <div>
            <h3 className="text-base font-semibold text-ink">
              {t('labelPartsHeading')}
            </h3>
            <p className="mt-1 text-sm text-muted">{t('labelPartsDescription')}</p>
          </div>

          <div className="flex flex-col gap-2">
            {parts.map((part, index) => {
              const assignedId = assignment[part.id];
              const assigned = assignedId ? partById.get(assignedId) : null;
              const isSelected = selectedPartId === part.id;
              const isCorrect = assignedId === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  data-testid={`label-part-${part.id}`}
                  data-selected={isSelected ? 'true' : 'false'}
                  data-assigned-label={assignedId ?? ''}
                  data-correct={labeledChecked ? (isCorrect ? 'true' : 'false') : undefined}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPartId(part.id)}
                  className={cn(
                    'flex min-h-11 items-center justify-between gap-2 rounded-control border px-3 py-2 text-start text-sm transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    isSelected
                      ? 'border-primary bg-primary-soft text-ink'
                      : 'border-line bg-card text-ink hover:border-primary',
                    labeledChecked && isCorrect && 'border-success bg-success-soft/60',
                    labeledChecked && !isCorrect && 'border-warning bg-warning-soft/50',
                  )}
                >
                  <span className="font-medium">
                    {t('labelPartSlot', { number: index + 1 })}
                  </span>
                  <span dir="auto" className="min-w-0 flex-1 break-words text-end">
                    {assigned ? assigned.label : t('labelPartEmpty')}
                  </span>
                  {labeledChecked ? (
                    isCorrect ? (
                      <CircleCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <CircleX aria-hidden="true" className="h-4 w-4 shrink-0 text-danger" />
                    )
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-muted">{t('labelPartsChoices')}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('labelPartsChoices')}>
              {shuffledLabels.map((item) => {
                const used = Object.values(assignment).includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`label-choice-${item.id}`}
                    data-used={used ? 'true' : 'false'}
                    onClick={() => handleChooseLabel(item.id)}
                    className={cn(
                      'inline-flex min-h-11 max-w-full items-center whitespace-normal break-words rounded-control border px-3 py-2 text-start text-sm font-medium transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary',
                      used
                        ? 'border-success/40 bg-success-soft/40 text-ink'
                        : 'border-line bg-card text-ink hover:border-primary hover:bg-primary-soft',
                    )}
                  >
                    <span dir="auto">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setLabeledChecked(true)}
            >
              {t('labelPartsCheck')}
            </Button>
            <Button
              type="button"
              variant="quiet"
              size="md"
              onClick={handleResetLabels}
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>{t('labelPartsReset')}</span>
            </Button>
          </div>

          {labeledChecked ? (
            <div data-testid="label-parts-feedback">
              <Notice tone={allLabeledCorrect ? 'success' : 'warning'} live>
                {allLabeledCorrect
                  ? t('labelPartsCorrect')
                  : t('labelPartsIncorrect')}
              </Notice>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
