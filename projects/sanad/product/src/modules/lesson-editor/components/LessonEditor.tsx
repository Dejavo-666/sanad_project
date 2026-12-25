'use client';

import { useState } from 'react';
import { Plus, Save, Send, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  Field,
  Input,
  LinkButton,
  Notice,
  Select,
  Tabs,
  Tech,
  Textarea,
} from '@/components/ui';
import type { LessonContent, QuizQuestion } from '@/modules/academy/types';
import {
  appendBlockInBothLanguages,
  cloneLessonContent,
  createEmptyQuizQuestion,
  EDITOR_ADDABLE_BLOCK_TYPES,
  type LessonEditorBlockType,
  type LessonEditorLessonData,
  type LessonEditorLocale,
  type LessonEditorSaveRequest,
} from '../types';
import { BlockEditor } from './BlockEditor';
import { issueText, plainFieldIssueText, type IssueTranslator } from './issue-text';

export type LessonEditorProps = {
  initial: LessonEditorLessonData;
  uiLocale: LessonEditorLocale;
};

type EditorState = {
  title: { en: string; ar: string };
  objectives: Array<{ en: string; ar: string }>;
  content: { en: LessonContent; ar: LessonContent };
  note: string;
};

type ApiIssueLike = {
  path?: unknown;
  field?: unknown;
  code?: unknown;
  message?: unknown;
  severity?: unknown;
  details?: unknown;
};

function cloneQuiz(quiz: QuizQuestion[]): QuizQuestion[] {
  return JSON.parse(JSON.stringify(quiz)) as QuizQuestion[];
}

function normalizeInitialContent(
  value: LessonContent | undefined,
  fallback: LessonContent,
): LessonContent {
  return value ? cloneLessonContent(value) : cloneLessonContent(fallback);
}

export function LessonEditor({ initial, uiLocale }: LessonEditorProps) {
  const t = useTranslations('lessonEditor');
  const translator: IssueTranslator = (key, values) =>
    values ? t(key as never, values as never) : t(key as never);
  const otherOf = (locale: LessonEditorLocale): LessonEditorLocale =>
    locale === 'en' ? 'ar' : 'en';
  const needsLabel = (locale: LessonEditorLocale): string =>
    locale === 'ar' ? t('editor.needsArabic') : t('editor.needsEnglish');

  const initialContent = {
    en: normalizeInitialContent(initial.drafts.en?.content, initial.content.en),
    ar: normalizeInitialContent(initial.drafts.ar?.content, initial.content.ar),
  };
  const initialState: EditorState = {
    title: { ...initial.title },
    objectives: initial.objectives.map((item) => ({ en: item.en, ar: item.ar })),
    content: initialContent,
    note: initial.drafts.en?.note ?? initial.drafts.ar?.note ?? '',
  };

  const [state, setState] = useState<EditorState>(initialState);
  const [baseline, setBaseline] = useState<string>(JSON.stringify(initialState));
  const [activeLocale, setActiveLocale] = useState<LessonEditorLocale>(uiLocale);
  const [newBlockType, setNewBlockType] = useState<LessonEditorBlockType>('text');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<string[]>([]);
  const [generalNotice, setGeneralNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const dirty = JSON.stringify(state) !== baseline;
  const activeContent = state.content[activeLocale];
  const otherContent = state.content[otherOf(activeLocale)];

  const updateCurrent = (
    locale: LessonEditorLocale,
    updater: (content: LessonContent) => LessonContent,
  ): void => {
    setState((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        [locale]: updater(previous.content[locale]),
      },
    }));
  };

  const updateBoth = (
    updater: (content: LessonContent, locale: LessonEditorLocale) => LessonContent,
  ): void => {
    setState((previous) => ({
      ...previous,
      content: {
        en: updater(previous.content.en, 'en'),
        ar: updater(previous.content.ar, 'ar'),
      },
    }));
  };

  const replaceBlock = (locale: LessonEditorLocale, index: number, nextBlock: LessonContent['blocks'][number]): void => {
    updateCurrent(locale, (content) => ({
      ...content,
      blocks: content.blocks.map((block, blockIndex) =>
        blockIndex === index ? nextBlock : block,
      ),
    }));
  };

  const replaceBothBlocks = (
    index: number,
    nextActive: LessonContent['blocks'][number],
    nextOther: LessonContent['blocks'][number],
  ): void => {
    const other = otherOf(activeLocale);
    setState((previous) => ({
      ...previous,
      content: {
        ...previous.content,
        [activeLocale]: {
          ...previous.content[activeLocale],
          blocks: previous.content[activeLocale].blocks.map((block, blockIndex) =>
            blockIndex === index ? nextActive : block,
          ),
        },
        [other]: {
          ...previous.content[other],
          blocks: previous.content[other].blocks.map((block, blockIndex) =>
            blockIndex === index ? nextOther : block,
          ),
        },
      },
    }));
  };

  const moveBlock = (index: number, delta: -1 | 1): void => {
    const target = index + delta;
    updateBoth((content) => {
      if (target < 0 || target >= content.blocks.length) return content;
      const blocks = [...content.blocks];
      const current = blocks[index];
      const swap = blocks[target];
      if (!current || !swap) return content;
      blocks[index] = swap;
      blocks[target] = current;
      const objectiveBlocks = content.objectiveBlocks.map((value) => {
        if (value === index) return target;
        if (value === target) return index;
        return value;
      });
      return { ...content, blocks, objectiveBlocks };
    });
  };

  const deleteBlock = (index: number): void => {
    updateBoth((content) => {
      const blocks = content.blocks.filter((_block, blockIndex) => blockIndex !== index);
      const maxIndex = Math.max(0, blocks.length - 1);
      const objectiveBlocks = content.objectiveBlocks
        .filter((value) => value !== index)
        .map((value) => {
          const shifted = value > index ? value - 1 : value;
          return Math.min(shifted, maxIndex);
        });
      return { ...content, blocks, objectiveBlocks };
    });
  };

  const addBlock = (): void => {
    setState((previous) => ({
      ...previous,
      content: appendBlockInBothLanguages(previous.content, newBlockType),
    }));
  };

  const updateObjective = (
    locale: LessonEditorLocale,
    index: number,
    value: string,
  ): void => {
    setState((previous) => ({
      ...previous,
      objectives: previous.objectives.map((objective, objectiveIndex) =>
        objectiveIndex === index ? { ...objective, [locale]: value } : objective,
      ),
    }));
  };

  const addObjective = (): void => {
    setState((previous) => ({ ...previous, objectives: [...previous.objectives, { en: '', ar: '' }] }));
    updateBoth((content) => ({
      ...content,
      objectiveBlocks: [
        ...content.objectiveBlocks,
        Math.min(0, Math.max(0, content.blocks.length - 1)),
      ],
    }));
  };

  const removeObjective = (index: number): void => {
    setState((previous) => ({
      ...previous,
      objectives: previous.objectives.filter((_objective, objectiveIndex) => objectiveIndex !== index),
    }));
    updateBoth((content) => ({
      ...content,
      objectiveBlocks: content.objectiveBlocks.filter((_value, objectiveIndex) => objectiveIndex !== index),
    }));
  };

  const updateQuizQuestionText = (
    locale: LessonEditorLocale,
    questionIndex: number,
    patch: Partial<Pick<QuizQuestion, 'question' | 'explanation'>>,
  ): void => {
    updateCurrent(locale, (content) => ({
      ...content,
      quiz: content.quiz.map((question, index) =>
        index === questionIndex ? { ...question, ...patch } : question,
      ),
    }));
  };

  const updateQuizOption = (
    locale: LessonEditorLocale,
    questionIndex: number,
    optionIndex: number,
    value: string,
  ): void => {
    updateCurrent(locale, (content) => ({
      ...content,
      quiz: content.quiz.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, idx) => (idx === optionIndex ? value : option)),
            }
          : question,
      ),
    }));
  };

  const setQuizAnswer = (questionIndex: number, optionIndex: number): void => {
    updateBoth((content) => ({
      ...content,
      quiz: content.quiz.map((question, index) =>
        index === questionIndex ? { ...question, answer: optionIndex } : question,
      ),
    }));
  };

  const addQuizQuestion = (): void => {
    const nextQuestion = createEmptyQuizQuestion(state.content[activeLocale].quiz.length);
    updateBoth((content) => ({
      ...content,
      quiz: [...content.quiz, cloneQuiz([nextQuestion])[0]!],
    }));
  };

  const removeQuizQuestion = (questionIndex: number): void => {
    updateBoth((content) => ({
      ...content,
      quiz: content.quiz.filter((_question, index) => index !== questionIndex),
    }));
  };

  const addQuizOption = (questionIndex: number): void => {
    updateBoth((content) => ({
      ...content,
      quiz: content.quiz.map((question, index) =>
        index === questionIndex ? { ...question, options: [...question.options, ''] } : question,
      ),
    }));
  };

  const removeQuizOption = (questionIndex: number, optionIndex: number): void => {
    updateBoth((content) => ({
      ...content,
      quiz: content.quiz.map((question, index) => {
        if (index !== questionIndex || question.options.length <= 1) return question;
        const options = question.options.filter((_option, idx) => idx !== optionIndex);
        const answer =
          question.answer === optionIndex
            ? 0
            : question.answer > optionIndex
              ? question.answer - 1
              : question.answer;
        return { ...question, options, answer: Math.min(answer, Math.max(0, options.length - 1)) };
      }),
    }));
  };

  const parseApiFailure = async (
    response: Response,
    fallback: string,
  ): Promise<void> => {
    let payload: { error?: { message?: unknown; details?: unknown } } | null = null;
    try {
      payload = (await response.json()) as { error?: { message?: unknown; details?: unknown } };
    } catch {
      payload = null;
    }
    const details =
      payload?.error?.details && typeof payload.error.details === 'object'
        ? (payload.error.details as Record<string, unknown>)
        : {};
    const rawList: unknown[] = Array.isArray(details.errors)
      ? details.errors
      : Array.isArray(details.fields)
        ? details.fields
        : [];
    const nextErrors: Record<string, string> = {};
    for (const raw of rawList) {
      if (!raw || typeof raw !== 'object') continue;
      const issue = raw as ApiIssueLike;
      const path =
        typeof issue.path === 'string'
          ? issue.path
          : typeof issue.field === 'string'
            ? issue.field
            : '';
      if (!path) continue;
      const code = typeof issue.code === 'string' ? issue.code : undefined;
      const message = typeof issue.message === 'string' ? issue.message : '';
      nextErrors[path] = plainFieldIssueText(
        path,
        code,
        message,
        translator,
        issue.details,
      );
    }
    setErrors(nextErrors);
    const rawWarnings: unknown[] = Array.isArray(details.warnings) ? details.warnings : [];
    setWarnings(
      rawWarnings.map((raw) => {
        if (!raw || typeof raw !== 'object') return '';
        const warning = raw as ApiIssueLike;
        if (
          typeof warning.path === 'string' &&
          typeof warning.code === 'string'
        ) {
          return issueText(
            {
              severity: 'warning',
              path: warning.path,
              field: warning.path,
              code: warning.code,
              message: typeof warning.message === 'string' ? warning.message : '',
              details:
                warning.details && typeof warning.details === 'object'
                  ? (warning.details as Record<string, unknown>)
                  : undefined,
            },
            translator,
          );
        }
        return typeof warning.message === 'string' ? warning.message : '';
      }).filter((item) => item.length > 0),
    );
    setGeneralNotice(Object.keys(nextErrors).length > 0 ? null : fallback);
  };

  const submit = async (action: 'draft' | 'publish'): Promise<void> => {
    if (action === 'draft') setSaving(true);
    else setPublishing(true);
    setGeneralNotice(null);
    setWarnings([]);
    setErrors({});
    try {
      const payload: LessonEditorSaveRequest = {
        action,
        title: state.title,
        objectives: state.objectives,
        content: state.content,
        note: state.note,
      };
      const response = await fetch(`/api/admin/lessons/${encodeURIComponent(initial.slug)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': uiLocale,
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        await parseApiFailure(
          response,
          action === 'publish' ? t('editor.publishError') : t('editor.draftError'),
        );
        return;
      }
      const result = (await response.json()) as {
        content?: { en: LessonContent; ar: LessonContent };
        title?: { en: string; ar: string };
        objectives?: Array<{ en: string; ar: string }>;
        note?: string | null;
        version?: number;
        warnings?: unknown[];
      };
      const nextState: EditorState = {
        title: result.title ?? state.title,
        objectives: result.objectives ?? state.objectives,
        content: result.content
          ? {
              en: normalizeInitialContent(result.content.en, state.content.en),
              ar: normalizeInitialContent(result.content.ar, state.content.ar),
            }
          : state.content,
        note:
          result.note === undefined ? state.note : (result.note ?? ''),
      };
      setState(nextState);
      setBaseline(JSON.stringify(nextState));
      if (action === 'publish') {
        setGeneralNotice(t('editor.publishedVersion', { version: result.version ?? '' }));
        const rawWarnings = Array.isArray(result.warnings) ? result.warnings : [];
        setWarnings(
          rawWarnings
            .map((raw) => {
              if (!raw || typeof raw !== 'object') return '';
              const warning = raw as ApiIssueLike;
              if (typeof warning.path === 'string' && typeof warning.code === 'string') {
                return issueText(
                  {
                    severity: 'warning',
                    path: warning.path,
                    field: warning.path,
                    code: warning.code,
                    message: typeof warning.message === 'string' ? warning.message : '',
                  },
                  translator,
                );
              }
              return typeof warning.message === 'string' ? warning.message : '';
            })
            .filter((item) => item.length > 0),
        );
      } else {
        setGeneralNotice(t('editor.savedDraft'));
      }
    } catch {
      setGeneralNotice(action === 'publish' ? t('editor.publishError') : t('editor.draftError'));
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  };

  const renderLocalePanel = (locale: LessonEditorLocale) => {
    const content = state.content[locale];
    const other = state.content[otherOf(locale)];
    const needs = needsLabel(otherOf(locale));
    const path = (suffix: string): string => `${locale}.${suffix}`;
    const otherTitle = state.title[otherOf(locale)];
    const otherIntro = other.intro;

    return (
      <div
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
        lang={locale}
        className="flex flex-col gap-6 text-start"
      >
        <Card padding="md" className="flex flex-col gap-4">
          <Field
            label={`${t('fields.title')}${otherTitle.trim().length === 0 ? ` (${needs})` : ''}`}
            error={errors[`title.${locale}`]}
          >
            <Input
              type="text"
              data-testid="lesson-title-input"
              value={state.title[locale]}
              onChange={(event) => {
                const value = event.target.value;
                setState((previous) => ({
                  ...previous,
                  title: { ...previous.title, [locale]: value },
                }));
              }}
            />
          </Field>

          <div className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-ink">{t('fields.objectives')}</h2>
            {state.objectives.map((objective, index) => (
              <Field
                key={`objective-${index}`}
                label={`${t('fields.objective', { number: index + 1 })}${objective[otherOf(locale)].trim().length === 0 ? ` (${needs})` : ''}`}
                error={errors[`objectives.${locale}.${index}`]}
              >
                <div className="flex items-start gap-2">
                  <Input
                    type="text"
                    value={objective[locale]}
                    onChange={(event) => updateObjective(locale, index, event.target.value)}
                  />
                  <Button
                    type="button"
                    variant="quiet"
                    aria-label={t('fields.removeObjective')}
                    onClick={() => removeObjective(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Field>
            ))}
            <div>
              <Button type="button" variant="secondary" onClick={addObjective}>
                <Plus className="h-4 w-4" />
                <span>{t('fields.addObjective')}</span>
              </Button>
            </div>
          </div>

          <Field label={t('fields.minutes')} error={errors[path('minutes')]}>
            <Input
              type="number"
              min={1}
              max={180}
              value={content.minutes}
              onChange={(event) => {
                const value = Number(event.target.value);
                updateBoth((current) => ({
                  ...current,
                  minutes: Number.isFinite(value) ? Math.trunc(value) : 0,
                }));
              }}
            />
          </Field>

          <Field
            label={`${t('fields.recap')}${other.recap.trim().length === 0 ? ` (${needs})` : ''}`}
            hint={t('fields.recapHint')}
            error={errors[path('recap')]}
          >
            <Textarea
              value={content.recap}
              onChange={(event) => {
                const value = event.target.value;
                updateCurrent(locale, (current) => ({ ...current, recap: value }));
              }}
              rows={3}
              autoGrow={false}
            />
          </Field>

          <Field
            label={`${t('fields.intro')}${otherIntro.trim().length === 0 ? ` (${needs})` : ''}`}
            error={errors[path('intro')]}
          >
            <Textarea
              data-testid="lesson-intro-input"
              value={content.intro}
              onChange={(event) => {
                const value = event.target.value;
                updateCurrent(locale, (current) => ({ ...current, intro: value }));
              }}
              rows={4}
              autoGrow={false}
            />
          </Field>
        </Card>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">{t('fields.blocks')}</h2>
          {content.blocks.length === 0 ? (
            <p className="text-sm text-muted">{t('fields.blocks')}</p>
          ) : null}
          {content.blocks.map((block, blockIndex) => (
            <BlockEditor
              key={`${locale}-block-${blockIndex}`}
              block={block}
              otherBlock={other.blocks[blockIndex] ?? null}
              locale={locale}
              otherLocale={otherOf(locale)}
              blockIndex={blockIndex}
              blockCount={content.blocks.length}
              errors={errors}
              onChangeBlock={(next) => replaceBlock(locale, blockIndex, next)}
              onChangeBoth={(next, nextOther) => {
                if (locale === activeLocale) {
                  replaceBothBlocks(blockIndex, next, nextOther);
                } else {
                  replaceBothBlocks(blockIndex, nextOther, next);
                }
              }}
              onMoveUp={() => moveBlock(blockIndex, -1)}
              onMoveDown={() => moveBlock(blockIndex, 1)}
              onDelete={() => deleteBlock(blockIndex)}
            />
          ))}
          <Card padding="md" className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Field label={t('fields.addBlockType')} className="min-w-0 flex-1">
              <Select
                value={newBlockType}
                onChange={(event) => {
                  const value = event.target.value;
                  if ((EDITOR_ADDABLE_BLOCK_TYPES as readonly string[]).includes(value)) {
                    setNewBlockType(value as LessonEditorBlockType);
                  }
                }}
                options={EDITOR_ADDABLE_BLOCK_TYPES.map((type) => ({
                  value: type,
                  label: t(`blockTypes.${type}`),
                }))}
              />
            </Field>
            <Button type="button" variant="secondary" onClick={addBlock}>
              <Plus className="h-4 w-4" />
              <span>{t('fields.addBlockButton')}</span>
            </Button>
          </Card>
        </section>

        <Card padding="md" className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-ink">{t('fields.keyPoints')}</h2>
          {content.keyPoints.map((point, pointIndex) => (
            <Field
              key={`key-point-${pointIndex}`}
              label={`${t('fields.keyPoint', { number: pointIndex + 1 })}${(other.keyPoints[pointIndex] ?? '').trim().length === 0 ? ` (${needs})` : ''}`}
              error={errors[path(`keyPoints[${pointIndex}]`)]}
            >
              <div className="flex items-start gap-2">
                <Input
                  type="text"
                  value={point}
                  onChange={(event) => {
                    const value = event.target.value;
                    updateCurrent(locale, (current) => ({
                      ...current,
                      keyPoints: current.keyPoints.map((item, index) =>
                        index === pointIndex ? value : item,
                      ),
                    }));
                  }}
                />
                <Button
                  type="button"
                  variant="quiet"
                  aria-label={t('fields.removeKeyPoint')}
                  onClick={() =>
                    updateBoth((current) => ({
                      ...current,
                      keyPoints: current.keyPoints.filter((_item, index) => index !== pointIndex),
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Field>
          ))}
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                updateBoth((current) => ({
                  ...current,
                  keyPoints: [...current.keyPoints, ''],
                }))
              }
            >
              <Plus className="h-4 w-4" />
              <span>{t('fields.addKeyPoint')}</span>
            </Button>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-ink">{t('fields.exercise')}</h2>
          <Field
            label={`${t('fields.exerciseTitle')}${other.exercise.title.trim().length === 0 ? ` (${needs})` : ''}`}
            error={errors[path('exercise.title')]}
          >
            <Input
              type="text"
              value={content.exercise.title}
              onChange={(event) => {
                const value = event.target.value;
                updateCurrent(locale, (current) => ({
                  ...current,
                  exercise: { ...current.exercise, title: value },
                }));
              }}
            />
          </Field>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-ink">{t('fields.exerciseSteps')}</h3>
            {content.exercise.steps.map((step, stepIndex) => (
              <Field
                key={`exercise-step-${stepIndex}`}
                label={`${t('fields.exerciseStep', { number: stepIndex + 1 })}${(other.exercise.steps[stepIndex] ?? '').trim().length === 0 ? ` (${needs})` : ''}`}
                error={errors[path(`exercise.steps[${stepIndex}]`)]}
              >
                <div className="flex items-start gap-2">
                  <Textarea
                    value={step}
                    onChange={(event) => {
                      const value = event.target.value;
                      updateCurrent(locale, (current) => ({
                        ...current,
                        exercise: {
                          ...current.exercise,
                          steps: current.exercise.steps.map((item, index) =>
                            index === stepIndex ? value : item,
                          ),
                        },
                      }));
                    }}
                    rows={2}
                    autoGrow={false}
                  />
                  <Button
                    type="button"
                    variant="quiet"
                    aria-label={t('fields.removeExerciseStep')}
                    onClick={() =>
                      updateBoth((current) => ({
                        ...current,
                        exercise: {
                          ...current.exercise,
                          steps: current.exercise.steps.filter((_item, index) => index !== stepIndex),
                        },
                      }))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Field>
            ))}
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  updateBoth((current) => ({
                    ...current,
                    exercise: {
                      ...current.exercise,
                      steps: [...current.exercise.steps, ''],
                    },
                  }))
                }
              >
                <Plus className="h-4 w-4" />
                <span>{t('fields.addExerciseStep')}</span>
              </Button>
            </div>
          </div>
          <Field
            label={`${t('fields.doneWhen')}${other.exercise.doneWhen.trim().length === 0 ? ` (${needs})` : ''}`}
            error={errors[path('exercise.doneWhen')]}
          >
            <Textarea
              value={content.exercise.doneWhen}
              onChange={(event) => {
                const value = event.target.value;
                updateCurrent(locale, (current) => ({
                  ...current,
                  exercise: { ...current.exercise, doneWhen: value },
                }));
              }}
              rows={2}
              autoGrow={false}
            />
          </Field>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-ink">{t('fields.safety')}</h3>
            {content.exercise.safety.map((item, safetyIndex) => (
              <Field
                key={`exercise-safety-${safetyIndex}`}
                label={`${t('fields.safetyItem', { number: safetyIndex + 1 })}${(other.exercise.safety[safetyIndex] ?? '').trim().length === 0 ? ` (${needs})` : ''}`}
                error={errors[path(`exercise.safety[${safetyIndex}]`)]}
              >
                <div className="flex items-start gap-2">
                  <Input
                    type="text"
                    value={item}
                    onChange={(event) => {
                      const value = event.target.value;
                      updateCurrent(locale, (current) => ({
                        ...current,
                        exercise: {
                          ...current.exercise,
                          safety: current.exercise.safety.map((entry, index) =>
                            index === safetyIndex ? value : entry,
                          ),
                        },
                      }));
                    }}
                  />
                  <Button
                    type="button"
                    variant="quiet"
                    aria-label={t('fields.removeSafety')}
                    onClick={() =>
                      updateBoth((current) => ({
                        ...current,
                        exercise: {
                          ...current.exercise,
                          safety: current.exercise.safety.filter((_item, index) => index !== safetyIndex),
                        },
                      }))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Field>
            ))}
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  updateBoth((current) => ({
                    ...current,
                    exercise: {
                      ...current.exercise,
                      safety: [...current.exercise.safety, ''],
                    },
                  }))
                }
              >
                <Plus className="h-4 w-4" />
                <span>{t('fields.addSafety')}</span>
              </Button>
            </div>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-ink">{t('fields.quiz')}</h2>
          {content.quiz.map((question, questionIndex) => {
            const otherQuestion = other.quiz[questionIndex];
            return (
              <div
                key={`quiz-${questionIndex}`}
                className="flex flex-col gap-3 rounded-control border border-line p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    <Tech>{t('fields.quizQuestion', { number: questionIndex + 1 })}</Tech>
                  </p>
                  <Button
                    type="button"
                    variant="quiet"
                    onClick={() => removeQuizQuestion(questionIndex)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t('fields.removeQuizQuestion')}</span>
                  </Button>
                </div>
                <Field
                  label={`${t('fields.quizQuestionText')}${!otherQuestion || otherQuestion.question.trim().length === 0 ? ` (${needs})` : ''}`}
                  error={errors[path(`quiz[${questionIndex}].question`)]}
                >
                  <Textarea
                    value={question.question}
                    onChange={(event) =>
                      updateQuizQuestionText(locale, questionIndex, { question: event.target.value })
                    }
                    rows={2}
                    autoGrow={false}
                  />
                </Field>
                <Field
                  label={`${t('fields.quizId')}`}
                  error={errors[path(`quiz[${questionIndex}].id`)]}
                >
                  <Input type="text" value={question.id} readOnly />
                </Field>
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium text-ink">{t('fields.quizOptions')}</p>
                  {question.options.map((option, optionIndex) => (
                    <Field
                      key={`quiz-option-${optionIndex}`}
                      label={`${t('fields.quizOption', { number: optionIndex + 1 })}${!otherQuestion || (otherQuestion.options[optionIndex] ?? '').trim().length === 0 ? ` (${needs})` : ''}`}
                      error={errors[path(`quiz[${questionIndex}].options[${optionIndex}]`)]}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-11 items-center gap-2 text-sm text-ink">
                          <input
                            type="radio"
                            name={`quiz-answer-${question.id}`}
                            checked={question.answer === optionIndex}
                            onChange={() => setQuizAnswer(questionIndex, optionIndex)}
                          />
                          <span>{t('fields.quizRightAnswer')}</span>
                        </label>
                        <Input
                          type="text"
                          value={option}
                          onChange={(event) =>
                            updateQuizOption(locale, questionIndex, optionIndex, event.target.value)
                          }
                          className="min-w-0 flex-1"
                        />
                        <Button
                          type="button"
                          variant="quiet"
                          aria-label={t('fields.removeQuizOption')}
                          onClick={() => removeQuizOption(questionIndex, optionIndex)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Field>
                  ))}
                  <div>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => addQuizOption(questionIndex)}
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t('fields.addQuizOption')}</span>
                    </Button>
                  </div>
                  {errors[path(`quiz[${questionIndex}].answer`)] ? (
                    <p role="alert" className="text-sm text-danger">
                      {errors[path(`quiz[${questionIndex}].answer`)]}
                    </p>
                  ) : null}
                </div>
                <Field
                  label={`${t('fields.quizExplanation')}${!otherQuestion || otherQuestion.explanation.trim().length === 0 ? ` (${needs})` : ''}`}
                  error={errors[path(`quiz[${questionIndex}].explanation`)]}
                >
                  <Textarea
                    value={question.explanation}
                    onChange={(event) =>
                      updateQuizQuestionText(locale, questionIndex, {
                        explanation: event.target.value,
                      })
                    }
                    rows={2}
                    autoGrow={false}
                  />
                </Field>
              </div>
            );
          })}
          {errors[path('quiz')] ? (
            <p role="alert" className="text-sm text-danger">
              {errors[path('quiz')]}
            </p>
          ) : null}
          <div>
            <Button type="button" variant="secondary" onClick={addQuizQuestion}>
              <Plus className="h-4 w-4" />
              <span>{t('fields.addQuizQuestion')}</span>
            </Button>
          </div>
        </Card>
      </div>
    );
  };

  const otherErrors = Object.entries(errors).filter(
    ([path]) =>
      path.startsWith('structure.') ||
      path === 'note' ||
      path === 'en' ||
      path === 'ar' ||
      path === `${activeLocale}.blocks` ||
      path === `${activeLocale}.quiz` ||
      path === `${activeLocale}.objectiveBlocks`,
  );

  return (
    <div className="flex flex-col gap-6">
      {dirty ? (
        <Notice tone="warning" live>
          {t('editor.unsavedBar')}
        </Notice>
      ) : null}

      {generalNotice ? (
        <Notice tone={Object.keys(errors).length > 0 || generalNotice === t('editor.publishError') || generalNotice === t('editor.draftError') ? 'danger' : 'success'} live>
          {generalNotice}
        </Notice>
      ) : null}

      {Object.keys(errors).length > 0 ? (
        <Notice tone="danger" title={t('editor.errorsTitle')} live>
          <ul className="flex flex-col gap-1 text-sm">
            {Object.entries(errors).map(([path, message]) => (
              <li key={path}>{message}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {warnings.length > 0 ? (
        <Notice tone="warning" title={t('editor.warningsTitle')}>
          <p className="text-sm">{t('editor.warningsHint')}</p>
          <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 text-sm">
            {warnings.map((warning, index) => (
              <li key={`warning-${index}`}>{warning}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {otherErrors.length > 0 ? (
        <Notice tone="danger" live>
          <ul className="flex list-disc flex-col gap-1 ps-5 text-sm">
            {otherErrors.map(([path, message]) => (
              <li key={path}>{message}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      <Card padding="md" className="flex flex-col gap-4">
        <Field label={t('editor.noteLabel')} hint={t('editor.noteHint')} error={errors.note}>
          <Input
            type="text"
            value={state.note}
            maxLength={200}
            onChange={(event) => {
              const value = event.target.value;
              setState((previous) => ({ ...previous, note: value }));
            }}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            loading={saving}
            disabled={saving || publishing}
            onClick={() => void submit('draft')}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? t('editor.saving') : t('editor.saveDraft')}</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            loading={publishing}
            disabled={saving || publishing}
            onClick={() => void submit('publish')}
          >
            <Send className="h-4 w-4" />
            <span>{publishing ? t('editor.publishing') : t('editor.publish')}</span>
          </Button>
          <LinkButton href={`/academy/lesson/${initial.slug}/history`} variant="secondary" size="lg">
            {t('editor.history')}
          </LinkButton>
          <LinkButton href={`/academy/lesson/${initial.slug}`} variant="quiet" size="lg">
            {t('editor.backToLesson')}
          </LinkButton>
        </div>
      </Card>

      <Tabs
        label={t('editor.tabsLabel')}
        value={activeLocale}
        onValueChange={(value) => {
          if (value === 'en' || value === 'ar') setActiveLocale(value);
        }}
        items={[
          {
            id: 'en',
            label: t('editor.tabEn'),
            content: renderLocalePanel('en'),
          },
          {
            id: 'ar',
            label: t('editor.tabAr'),
            content: renderLocalePanel('ar'),
          },
        ]}
      />
    </div>
  );
}
