'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Field, Input, Notice, Select, Textarea } from '@/components/ui';
import type { Block, LessonContent } from '@/modules/academy/types';
import { BlockEditor } from '@/modules/lesson-editor/components/BlockEditor';
import { LinesField } from './LinesField';
import { useStudioAction } from './useStudioAction';

type Loc = 'en' | 'ar';
type Pair = Record<Loc, LessonContent>;

/**
 * Edits the text of a piece in both languages. It uses the lesson editor's own
 * block fields; saving makes a new version that waits for review again.
 */
export function PieceEditForm({
  pieceId,
  version,
  hidden,
  initial,
}: {
  pieceId: string;
  version: number;
  hidden: boolean;
  initial: Pair;
}) {
  const t = useTranslations('studio');
  const tEditor = useTranslations('lessonEditor');
  const { busy, error, run } = useStudioAction();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Pair>(() => structuredClone(initial));
  const [loc, setLoc] = useState<Loc>('en');
  const [note, setNote] = useState('');
  const other: Loc = loc === 'en' ? 'ar' : 'en';
  const content = draft[loc];

  const change = (which: Loc, patch: Partial<LessonContent>) =>
    setDraft((current) => ({ ...current, [which]: { ...current[which], ...patch } }));

  const setBlocks = (next: Partial<Record<Loc, Block>>, index: number) =>
    setDraft((current) => {
      const result = { ...current };
      for (const which of ['en', 'ar'] as const) {
        const block = next[which];
        if (!block) continue;
        result[which] = {
          ...current[which],
          blocks: current[which].blocks.map((item, i) => (i === index ? block : item)),
        };
      }
      return result;
    });

  /** Blocks are moved and deleted in both languages, with their objectives. */
  const rearrange = (order: (length: number) => number[]) =>
    setDraft((current) => {
      const apply = (item: LessonContent): LessonContent => {
        const indexes = order(item.blocks.length);
        return {
          ...item,
          blocks: indexes.map((index) => item.blocks[index]!),
          objectiveBlocks: item.objectiveBlocks.map((index) =>
            Math.max(0, indexes.indexOf(index)),
          ),
        };
      };
      return { en: apply(current.en), ar: apply(current.ar) };
    });

  const move = (index: number, delta: -1 | 1) =>
    rearrange((length) => {
      const indexes = Array.from({ length }, (_, i) => i);
      const target = index + delta;
      if (target < 0 || target >= length) return indexes;
      [indexes[index], indexes[target]] = [indexes[target]!, indexes[index]!];
      return indexes;
    });

  const setQuiz = (which: Loc, index: number, patch: Partial<LessonContent['quiz'][number]>) =>
    change(which, {
      quiz: draft[which].quiz.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const save = async () => {
    const result = await run(`/api/admin/content/${pieceId}`, {
      action: 'edit',
      version,
      content: draft,
      ...(note.trim() ? { note: note.trim() } : {}),
    });
    if (result.ok) setOpen(false);
  };

  if (!open) {
    return (
      <div>
        <Button type="button" variant="secondary" onClick={() => setOpen(true)} data-testid="edit-piece">
          {t('versions.edit')}
        </Button>
      </div>
    );
  }

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="piece-edit-form">
      <h2 className="text-lg font-semibold text-ink">{t('versions.edit')}</h2>
      <p className="text-sm text-muted">{t(hidden ? 'versions.editHidden' : 'versions.editLosesExpert')}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={tEditor('editor.tabsLabel')}>
        {(['en', 'ar'] as const).map((item) => (
          <Button
            key={item}
            type="button"
            size="md"
            variant={item === loc ? 'primary' : 'secondary'}
            aria-pressed={item === loc}
            onClick={() => setLoc(item)}
          >
            {item === 'en' ? t('review.english') : t('review.arabic')}
          </Button>
        ))}
      </div>
      <div key={loc} dir={loc === 'ar' ? 'rtl' : 'ltr'} className="flex flex-col gap-4 text-start">
        <Field label={tEditor('fields.intro')}>
          <Textarea
            value={content.intro}
            rows={4}
            lang={loc}
            onChange={(event) => change(loc, { intro: event.target.value })}
          />
        </Field>
        {content.blocks.map((block, index) => (
          <BlockEditor
            key={`${loc}-${index}`}
            block={block}
            otherBlock={draft[other].blocks[index] ?? null}
            locale={loc}
            otherLocale={other}
            blockIndex={index}
            blockCount={content.blocks.length}
            errors={{}}
            onChangeBlock={(next) => setBlocks({ [loc]: next }, index)}
            onChangeBoth={(next, nextOther) =>
              setBlocks({ [loc]: next, [other]: nextOther }, index)
            }
            onMoveUp={() => move(index, -1)}
            onMoveDown={() => move(index, 1)}
            onDelete={() =>
              rearrange((length) =>
                Array.from({ length }, (_, i) => i).filter((i) => i !== index),
              )
            }
          />
        ))}
        <LinesField
          label={tEditor('fields.keyPoints')}
          hint={t('fixes.linesHelp')}
          items={content.keyPoints}
          onChange={(keyPoints) => change(loc, { keyPoints })}
        />
        <Field label={tEditor('fields.exerciseTitle')}>
          <Input
            value={content.exercise.title}
            onChange={(event) =>
              change(loc, { exercise: { ...content.exercise, title: event.target.value } })
            }
          />
        </Field>
        <LinesField
          label={tEditor('fields.exerciseSteps')}
          hint={t('fixes.linesHelp')}
          items={content.exercise.steps}
          onChange={(steps) => change(loc, { exercise: { ...content.exercise, steps } })}
        />
        <Field label={tEditor('fields.doneWhen')}>
          <Textarea
            value={content.exercise.doneWhen}
            rows={2}
            onChange={(event) =>
              change(loc, { exercise: { ...content.exercise, doneWhen: event.target.value } })
            }
          />
        </Field>
        <LinesField
          label={tEditor('fields.safety')}
          hint={t('fixes.linesHelp')}
          items={content.exercise.safety}
          onChange={(safety) => change(loc, { exercise: { ...content.exercise, safety } })}
        />
        {content.quiz.map((question, index) => (
          <Card key={question.id} padding="md" className="flex flex-col gap-3">
            <Field label={tEditor('fields.quizQuestion', { number: index + 1 })}>
              <Textarea
                value={question.question}
                rows={2}
                onChange={(event) => setQuiz(loc, index, { question: event.target.value })}
              />
            </Field>
            {question.options.map((option, optionIndex) => (
              <Field
                key={optionIndex}
                label={tEditor('fields.quizOption', { number: optionIndex + 1 })}
              >
                <Input
                  value={option}
                  onChange={(event) =>
                    setQuiz(loc, index, {
                      options: question.options.map((item, i) =>
                        i === optionIndex ? event.target.value : item,
                      ),
                    })
                  }
                />
              </Field>
            ))}
            <Field label={tEditor('fields.quizRightAnswer')}>
              <Select
                value={String(question.answer)}
                options={question.options.map((_, optionIndex) => ({
                  value: String(optionIndex),
                  label: tEditor('fields.quizOption', { number: optionIndex + 1 }),
                }))}
                onChange={(event) => {
                  const answer = Number(event.target.value);
                  setDraft((current) => ({
                    en: withAnswer(current.en, index, answer),
                    ar: withAnswer(current.ar, index, answer),
                  }));
                }}
              />
            </Field>
            <Field label={tEditor('fields.quizExplanation')}>
              <Textarea
                value={question.explanation}
                rows={2}
                onChange={(event) => setQuiz(loc, index, { explanation: event.target.value })}
              />
            </Field>
          </Card>
        ))}
      </div>
      <Field label={t('versions.note')}>
        <Input value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} />
      </Field>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="primary" loading={busy} onClick={() => void save()} data-testid="save-piece">
          {t('versions.save')}
        </Button>
        <Button
          type="button"
          variant="quiet"
          onClick={() => {
            setDraft(structuredClone(initial));
            setOpen(false);
          }}
        >
          {tEditor('fields.cancel')}
        </Button>
      </div>
    </Card>
  );
}

function withAnswer(content: LessonContent, index: number, answer: number): LessonContent {
  return {
    ...content,
    quiz: content.quiz.map((item, i) => (i === index ? { ...item, answer } : item)),
  };
}
