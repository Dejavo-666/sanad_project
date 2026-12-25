'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  Notice,
  Tech,
  Textarea,
} from '@/components/ui';
import type { Block, Picture } from '@/modules/academy/types';
import {
  createEmptyBlock,
  type LessonEditorBlockType,
  type LessonEditorLocale,
} from '../types';
import { PictureSlotEditor, type PicturePatch } from './PictureSlotEditor';
import {
  collectDiagramEditableFields,
  diagramFieldValue,
  updateDiagramField,
} from './diagram-fields';
import { uploadVideoFile } from './media-upload';

export type BlockEditorProps = {
  block: Block;
  otherBlock: Block | null;
  locale: LessonEditorLocale;
  otherLocale: LessonEditorLocale;
  blockIndex: number;
  blockCount: number;
  errors: Record<string, string>;
  onChangeBlock: (next: Block) => void;
  onChangeBoth: (next: Block, nextOther: Block) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
};

function cloneBlock<T extends Block>(block: T): T {
  return JSON.parse(JSON.stringify(block)) as T;
}

function emptyCompanion(block: Block): Block {
  if (
    block.type === 'text' ||
    block.type === 'steps' ||
    block.type === 'order' ||
    block.type === 'warning' ||
    block.type === 'compare' ||
    block.type === 'terms' ||
    block.type === 'image' ||
    block.type === 'video'
  ) {
    return createEmptyBlock(block.type as LessonEditorBlockType);
  }
  return cloneBlock(block);
}

function patchPictureOnBlock(
  source: Block,
  kind: 'image' | 'step',
  pictureIndex: number | null,
  patch: PicturePatch,
): Block {
  const next = cloneBlock(source);
  const mutate = (picture: Picture): Picture => {
    const updated: Picture = { ...picture };
    if (patch.brief !== undefined) updated.brief = patch.brief;
    if (patch.alt !== undefined) updated.alt = patch.alt;
    if (patch.uploadId !== undefined) {
      if (patch.uploadId === null) delete updated.uploadId;
      else updated.uploadId = patch.uploadId;
    }
    if (patch.credit !== undefined) {
      if (patch.credit === null) delete updated.credit;
      else updated.credit = patch.credit;
    }
    return updated;
  };
  if (kind === 'image' && next.type === 'image') {
    next.picture = mutate(next.picture);
    return next;
  }
  if ((next.type === 'steps' || next.type === 'order') && pictureIndex !== null) {
    const entry = next.pictures?.[pictureIndex];
    if (entry) {
      entry.picture = mutate(entry.picture);
    }
  }
  return next;
}

export function BlockEditor({
  block,
  otherBlock,
  locale,
  otherLocale,
  blockIndex,
  blockCount,
  errors,
  onChangeBlock,
  onChangeBoth,
  onMoveUp,
  onMoveDown,
  onDelete,
}: BlockEditorProps) {
  const t = useTranslations('lessonEditor');
  const basePath = `${locale}.blocks[${blockIndex}]`;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const needsOtherLabel = otherLocale === 'ar' ? t('editor.needsArabic') : t('editor.needsEnglish');
  const matchedOther = otherBlock && otherBlock.type === block.type ? otherBlock : null;
  const companion = (): Block => matchedOther ?? emptyCompanion(block);

  const mutateCurrent = (mutator: (draft: Block) => void): void => {
    const next = cloneBlock(block);
    mutator(next);
    onChangeBlock(next);
  };

  const mutateBoth = (mutator: (draft: Block, other: Block) => void): void => {
    const next = cloneBlock(block);
    const nextOther = cloneBlock(companion());
    mutator(next, nextOther);
    onChangeBoth(next, nextOther);
  };

  const applyPicturePatch = (
    kind: 'image' | 'step',
    pictureIndex: number | null,
    patch: PicturePatch,
    shared: boolean,
  ): void => {
    if (shared) {
      onChangeBoth(
        patchPictureOnBlock(block, kind, pictureIndex, patch),
        patchPictureOnBlock(companion(), kind, pictureIndex, patch),
      );
    } else {
      onChangeBlock(patchPictureOnBlock(block, kind, pictureIndex, patch));
    }
  };

  const errorText = (suffix: string): string | undefined => errors[`${basePath}${suffix}`];
  const blockErrors = Object.entries(errors).filter(
    ([path]) =>
      path === basePath ||
      path === `${basePath}.spec` ||
      path === `${basePath}.items` ||
      path === `${basePath}.good` ||
      path === `${basePath}.bad` ||
      path === `${basePath}.pictures`,
  );

  const handleVideoFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setVideoUploading(true);
    setVideoError(null);
    try {
      const uploadId = await uploadVideoFile(file, locale);
      mutateBoth((draft, other) => {
        if (draft.type === 'video') draft.uploadId = uploadId;
        if (other.type === 'video') other.uploadId = uploadId;
      });
    } catch {
      setVideoError(t('block.videoFailed'));
    } finally {
      setVideoUploading(false);
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0) return;
    mutateBoth((draft, other) => {
      if (
        (draft.type !== 'steps' && draft.type !== 'order') ||
        (other.type !== 'steps' && other.type !== 'order')
      ) {
        return;
      }
      if (to >= draft.items.length || to >= other.items.length) return;
      for (const target of [draft, other]) {
        const [moved] = target.items.splice(from, 1);
        target.items.splice(to, 0, moved ?? '');
        target.pictures = (target.pictures ?? [])
          .map((entry) => {
            let step = entry.step;
            if (step === from) step = to;
            else if (from < to && step > from && step <= to) step -= 1;
            else if (from > to && step >= to && step < from) step += 1;
            return { ...entry, step };
          })
          .sort((left, right) => left.step - right.step);
      }
    });
  };

  const renderItemsBlock = (
    typedBlock: Extract<Block, { type: 'steps' | 'order' }>,
    typedOther: Extract<Block, { type: 'steps' | 'order' }> | null,
  ) => {
    const pictures = typedBlock.pictures ?? [];
    const otherPictures = typedOther?.pictures ?? [];
    const picturesByStep = new Map<number, { index: number; picture: Picture }>();
    pictures.forEach((entry, index) => {
      if (!picturesByStep.has(entry.step)) {
        picturesByStep.set(entry.step, { index, picture: entry.picture });
      }
    });
    return (
      <>
        <Field
          label={`${t('block.heading')}${!typedOther || typedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
          error={errorText('.heading')}
        >
          <Input
            type="text"
            value={typedBlock.heading}
            onChange={(event) => {
              const value = event.target.value;
              mutateCurrent((draft) => {
                if (draft.type === 'steps' || draft.type === 'order') draft.heading = value;
              });
            }}
          />
        </Field>

        <div className="flex flex-col gap-3">
          {typedBlock.items.map((item, itemIndex) => {
            const pictureEntry = picturesByStep.get(itemIndex);
            const otherStepPicture = otherPictures.find((entry) => entry.step === itemIndex) ?? null;
            const otherItem = typedOther?.items[itemIndex] ?? '';
            return (
              <div key={`item-${itemIndex}`} className="flex flex-col gap-2 rounded-control border border-line p-3">
                <Field
                  label={`${t('block.stepNumber', { number: itemIndex + 1 })}${otherItem.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
                  error={errorText(`.items[${itemIndex}]`)}
                >
                  <div className="flex flex-wrap items-start gap-2">
                    <Textarea
                      className="min-w-[150px] flex-1"
                      value={item}
                      onChange={(event) => {
                        const value = event.target.value;
                        mutateCurrent((draft) => {
                          if (draft.type === 'steps' || draft.type === 'order') {
                            draft.items[itemIndex] = value;
                          }
                        });
                      }}
                      rows={2}
                      autoGrow={false}
                    />
                    <div className="flex max-w-full flex-wrap items-center gap-1">
                      <Button
                        type="button"
                        variant="quiet"
                        disabled={itemIndex === 0}
                        aria-label={t('block.moveStepUp')}
                        onClick={() => moveItem(itemIndex, itemIndex - 1)}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="quiet"
                        disabled={itemIndex >= typedBlock.items.length - 1}
                        aria-label={t('block.moveStepDown')}
                        onClick={() => moveItem(itemIndex, itemIndex + 1)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="quiet"
                        aria-label={t('block.removeItem')}
                        onClick={() =>
                          mutateBoth((draft, other) => {
                            if (
                              (draft.type === 'steps' || draft.type === 'order') &&
                              (other.type === 'steps' || other.type === 'order')
                            ) {
                              draft.items.splice(itemIndex, 1);
                              other.items.splice(itemIndex, 1);
                              for (const target of [draft, other]) {
                                const nextPictures = (target.pictures ?? [])
                                  .filter((entry) => entry.step !== itemIndex)
                                  .map((entry) =>
                                    entry.step > itemIndex
                                      ? { ...entry, step: entry.step - 1 }
                                      : entry,
                                  );
                                target.pictures = nextPictures;
                              }
                            }
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Field>

                {pictureEntry ? (
                  <PictureSlotEditor
                    locale={locale}
                    otherLocale={otherLocale}
                    picture={pictureEntry.picture}
                    otherPicture={otherStepPicture?.picture ?? null}
                    path={`${basePath}.pictures[${pictureEntry.index}].picture`}
                    errors={errors}
                    onChange={(patch, shared) =>
                      applyPicturePatch('step', pictureEntry.index, patch, shared)
                    }
                    onRemoveSlot={() =>
                      mutateBoth((draft, other) => {
                        if (
                          (draft.type === 'steps' || draft.type === 'order') &&
                          (other.type === 'steps' || other.type === 'order')
                        ) {
                          draft.pictures?.splice(pictureEntry.index, 1);
                          other.pictures?.splice(pictureEntry.index, 1);
                        }
                      })
                    }
                  />
                ) : (
                  <div>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        mutateBoth((draft, other) => {
                          if (
                            (draft.type === 'steps' || draft.type === 'order') &&
                            (other.type === 'steps' || other.type === 'order')
                          ) {
                            draft.pictures = [...(draft.pictures ?? []), { step: itemIndex, picture: { brief: '', alt: '' } }];
                            other.pictures = [...(other.pictures ?? []), { step: itemIndex, picture: { brief: '', alt: '' } }];
                          }
                        })
                      }
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t('picture.addPictureToStep')}</span>
                    </Button>
                  </div>
                )}
                {errorText(`.pictures[${pictureEntry?.index ?? 0}].step`) ? (
                  <p role="alert" className="text-sm text-danger">
                    {errorText(`.pictures[${pictureEntry?.index ?? 0}].step`)}
                  </p>
                ) : null}
              </div>
            );
          })}
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                mutateBoth((draft, other) => {
                  if (
                    (draft.type === 'steps' || draft.type === 'order') &&
                    (other.type === 'steps' || other.type === 'order')
                  ) {
                    draft.items.push('');
                    other.items.push('');
                  }
                })
              }
            >
              <Plus className="h-4 w-4" />
              <span>{t('block.addItem')}</span>
            </Button>
          </div>
        </div>
      </>
    );
  };

  return (
    <section
      data-testid={`lesson-editor-block-${blockIndex}`}
      data-block-type={block.type}
      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">
            <Tech>{t('fields.blockNumber', { number: blockIndex + 1 })}</Tech>
          </Badge>
          <Badge tone="neutral">{t(`blockTypes.${block.type}`)}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="quiet"
            disabled={blockIndex === 0}
            aria-label={t('fields.moveUp')}
            onClick={onMoveUp}
          >
            <ArrowUp className="h-4 w-4" />
            <span>{t('fields.moveUp')}</span>
          </Button>
          <Button
            type="button"
            variant="quiet"
            disabled={blockIndex >= blockCount - 1}
            aria-label={t('fields.moveDown')}
            onClick={onMoveDown}
          >
            <ArrowDown className="h-4 w-4" />
            <span>{t('fields.moveDown')}</span>
          </Button>
          <Button
            type="button"
            variant="quiet"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="h-4 w-4" />
            <span>{t('fields.deleteBlock')}</span>
          </Button>
        </div>
      </div>

      {confirmDelete ? (
        <Notice tone="warning" title={t('fields.confirmDelete')} live>
          <p className="text-sm">{t('fields.confirmDeleteText')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setConfirmDelete(false);
                onDelete();
              }}
            >
              {t('fields.confirmDeleteButton')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setConfirmDelete(false)}>
              {t('fields.cancel')}
            </Button>
          </div>
        </Notice>
      ) : null}

      {blockErrors.length > 0 ? (
        <Notice tone="danger" live>
          <ul className="flex flex-col gap-1 text-sm">
            {blockErrors.map(([path, message]) => (
              <li key={path}>{message}</li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {block.type === 'text' ? (
        <>
          <Field
            label={`${t('block.heading')}${!matchedOther || matchedOther.type !== 'text' || matchedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
            error={errorText('.heading')}
          >
            <Input
              type="text"
              data-testid="block-heading-input"
              value={block.heading}
              onChange={(event) => {
                const value = event.target.value;
                mutateCurrent((draft) => {
                  if (draft.type === 'text') draft.heading = value;
                });
              }}
            />
          </Field>
          <Field
            label={`${t('block.body')}${!matchedOther || matchedOther.type !== 'text' || matchedOther.body.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
            error={errorText('.body')}
          >
            <Textarea
              data-testid="block-body-input"
              value={block.body}
              onChange={(event) => {
                const value = event.target.value;
                mutateCurrent((draft) => {
                  if (draft.type === 'text') draft.body = value;
                });
              }}
              rows={4}
              autoGrow={false}
            />
          </Field>
        </>
      ) : null}

      {block.type === 'warning' ? (
        <Field
          label={`${t('block.body')}${!matchedOther || matchedOther.type !== 'warning' || matchedOther.body.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
          error={errorText('.body')}
        >
          <Textarea
            value={block.body}
            onChange={(event) => {
              const value = event.target.value;
              mutateCurrent((draft) => {
                if (draft.type === 'warning') draft.body = value;
              });
            }}
            rows={3}
            autoGrow={false}
          />
        </Field>
      ) : null}

      {block.type === 'steps' || block.type === 'order'
        ? renderItemsBlock(
            block,
            matchedOther && (matchedOther.type === 'steps' || matchedOther.type === 'order')
              ? matchedOther
              : null,
          )
        : null}

      {block.type === 'image' ? (
        <>
          <Field
            label={`${t('block.heading')}${!matchedOther || matchedOther.type !== 'image' || matchedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
            error={errorText('.heading')}
          >
            <Input
              type="text"
              value={block.heading}
              onChange={(event) => {
                const value = event.target.value;
                mutateCurrent((draft) => {
                  if (draft.type === 'image') draft.heading = value;
                });
              }}
            />
          </Field>
          <PictureSlotEditor
            locale={locale}
            otherLocale={otherLocale}
            picture={block.picture}
            otherPicture={matchedOther && matchedOther.type === 'image' ? matchedOther.picture : null}
            path={`${basePath}.picture`}
            errors={errors}
            onChange={(patch, shared) => applyPicturePatch('image', null, patch, shared)}
          />
          <Field
            label={`${t('block.caption')}${!matchedOther || matchedOther.type !== 'image' ? ` (${needsOtherLabel})` : matchedOther.caption.trim().length === 0 && block.caption.trim().length > 0 ? ` (${needsOtherLabel})` : ''}`}
            error={errorText('.caption')}
          >
            <Input
              type="text"
              value={block.caption}
              onChange={(event) => {
                const value = event.target.value;
                mutateCurrent((draft) => {
                  if (draft.type === 'image') draft.caption = value;
                });
              }}
            />
          </Field>
        </>
      ) : null}

      {block.type === 'compare'
        ? (() => {
            const otherCompare =
              matchedOther && matchedOther.type === 'compare' ? matchedOther : null;
            return (
              <>
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-semibold text-ink">{t('block.good')}</p>
                  {block.good.map((item, index) => (
                    <Field
                      key={`good-${index}`}
                      label={`${t('block.goodItem', { number: index + 1 })}${!otherCompare || !otherCompare.good[index] ? ` (${needsOtherLabel})` : ''}`}
                      error={errorText(`.good[${index}]`)}
                    >
                      <div className="flex items-start gap-2">
                        <Input
                          type="text"
                          value={item}
                          onChange={(event) => {
                            const value = event.target.value;
                            mutateCurrent((draft) => {
                              if (draft.type === 'compare') draft.good[index] = value;
                            });
                          }}
                        />
                        <Button
                          type="button"
                          variant="quiet"
                          aria-label={t('block.removeGood')}
                          onClick={() =>
                            mutateBoth((draft, other) => {
                              if (draft.type === 'compare' && other.type === 'compare') {
                                draft.good.splice(index, 1);
                                other.good.splice(index, 1);
                              }
                            })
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
                        mutateBoth((draft, other) => {
                          if (draft.type === 'compare' && other.type === 'compare') {
                            draft.good.push('');
                            other.good.push('');
                          }
                        })
                      }
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t('block.addGood')}</span>
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-semibold text-ink">{t('block.bad')}</p>
                  {block.bad.map((item, index) => (
                    <Field
                      key={`bad-${index}`}
                      label={`${t('block.badItem', { number: index + 1 })}${!otherCompare || !otherCompare.bad[index] ? ` (${needsOtherLabel})` : ''}`}
                      error={errorText(`.bad[${index}]`)}
                    >
                      <div className="flex items-start gap-2">
                        <Input
                          type="text"
                          value={item}
                          onChange={(event) => {
                            const value = event.target.value;
                            mutateCurrent((draft) => {
                              if (draft.type === 'compare') draft.bad[index] = value;
                            });
                          }}
                        />
                        <Button
                          type="button"
                          variant="quiet"
                          aria-label={t('block.removeBad')}
                          onClick={() =>
                            mutateBoth((draft, other) => {
                              if (draft.type === 'compare' && other.type === 'compare') {
                                draft.bad.splice(index, 1);
                                other.bad.splice(index, 1);
                              }
                            })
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
                        mutateBoth((draft, other) => {
                          if (draft.type === 'compare' && other.type === 'compare') {
                            draft.bad.push('');
                            other.bad.push('');
                          }
                        })
                      }
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t('block.addBad')}</span>
                    </Button>
                  </div>
                </div>
              </>
            );
          })()
        : null}

      {block.type === 'terms'
        ? (() => {
            const otherTerms = matchedOther && matchedOther.type === 'terms' ? matchedOther : null;
            return (
              <div className="flex flex-col gap-3">
                {block.items.map((item, index) => {
                  const otherItem = otherTerms?.items[index];
                  return (
                    <div key={`term-${index}`} className="flex flex-col gap-3 rounded-control border border-line p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {t('block.termNumber', { number: index + 1 })}
                        </p>
                        <Button
                          type="button"
                          variant="quiet"
                          onClick={() =>
                            mutateBoth((draft, other) => {
                              if (draft.type === 'terms' && other.type === 'terms') {
                                draft.items.splice(index, 1);
                                other.items.splice(index, 1);
                              }
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>{t('block.removeTerm')}</span>
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Field
                          label={`${t('block.term')}${!otherItem || otherItem.term.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
                          error={errorText(`.items[${index}].term`)}
                        >
                          <Input
                            type="text"
                            value={item.term}
                            onChange={(event) => {
                              const value = event.target.value;
                              mutateCurrent((draft) => {
                                if (draft.type === 'terms') draft.items[index].term = value;
                              });
                            }}
                          />
                        </Field>
                        <Field
                          label={`${t('block.original')}${!otherItem || otherItem.original.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
                          error={errorText(`.items[${index}].original`)}
                        >
                          <Input
                            type="text"
                            value={item.original}
                            onChange={(event) => {
                              const value = event.target.value;
                              mutateCurrent((draft) => {
                                if (draft.type === 'terms') draft.items[index].original = value;
                              });
                            }}
                          />
                        </Field>
                        <Field
                          label={`${t('block.meaning')}${!otherItem || otherItem.meaning.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
                          error={errorText(`.items[${index}].meaning`)}
                        >
                          <Input
                            type="text"
                            value={item.meaning}
                            onChange={(event) => {
                              const value = event.target.value;
                              mutateCurrent((draft) => {
                                if (draft.type === 'terms') draft.items[index].meaning = value;
                              });
                            }}
                          />
                        </Field>
                      </div>
                    </div>
                  );
                })}
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      mutateBoth((draft, other) => {
                        if (draft.type === 'terms' && other.type === 'terms') {
                          draft.items.push({ term: '', original: '', meaning: '' });
                          other.items.push({ term: '', original: '', meaning: '' });
                        }
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t('block.addTerm')}</span>
                  </Button>
                </div>
              </div>
            );
          })()
        : null}

      {block.type === 'diagram'
        ? (() => {
            const fields = collectDiagramEditableFields(block.spec);
            const otherSpec = matchedOther && matchedOther.type === 'diagram' ? matchedOther.spec : null;
            return (
              <>
                <Field
                  label={`${t('block.heading')}${!matchedOther || matchedOther.type !== 'diagram' || matchedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
                  error={errorText('.heading')}
                >
                  <Input
                    type="text"
                    value={block.heading}
                    onChange={(event) => {
                      const value = event.target.value;
                      mutateCurrent((draft) => {
                        if (draft.type === 'diagram') draft.heading = value;
                      });
                    }}
                  />
                </Field>
                <Notice tone="info">{t('block.diagramHint')}</Notice>
                <div className="flex flex-col gap-3">
                  {fields.map((field, index) => {
                    const baseLabel =
                      field.kind === 'note'
                        ? t('block.diagramNote')
                        : field.kind === 'reason'
                          ? t('block.diagramReason')
                          : t('block.diagramLabel');
                    const otherValue = otherSpec ? diagramFieldValue(otherSpec, field.path) : '';
                    const showNeeds =
                      field.kind !== 'note' && otherValue.trim().length === 0;
                    return (
                      <Field
                        key={field.path}
                        label={`${baseLabel} ${index + 1}${showNeeds ? ` (${needsOtherLabel})` : ''}`}
                      >
                        <Input
                          type="text"
                          value={field.value}
                          onChange={(event) => {
                            const value = event.target.value;
                            mutateCurrent((draft) => {
                              if (draft.type === 'diagram') {
                                draft.spec = updateDiagramField(draft.spec, field.segments, value);
                              }
                            });
                          }}
                        />
                      </Field>
                    );
                  })}
                </div>
                {errorText('.spec') ? (
                  <p role="alert" className="text-sm text-danger">
                    {errorText('.spec')}
                  </p>
                ) : null}
              </>
            );
          })()
        : null}

      {block.type === 'video' ? (
        <>
          <input
            ref={videoInputRef}
            data-testid="video-file-input"
            type="file"
            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
            className="hidden"
            tabIndex={-1}
            onChange={(event) => void handleVideoFile(event)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={block.uploadId ? 'secondary' : 'primary'}
              loading={videoUploading}
              onClick={() => videoInputRef.current?.click()}
            >
              {videoUploading
                ? t('block.videoUploading')
                : block.uploadId
                  ? t('block.replaceVideo')
                  : t('block.videoUpload')}
            </Button>
            {block.uploadId ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  mutateBoth((draft, other) => {
                    if (draft.type === 'video') draft.uploadId = '';
                    if (other.type === 'video') other.uploadId = '';
                  })
                }
              >
                {t('block.removeVideo')}
              </Button>
            ) : null}
          </div>
          <p className="text-sm text-muted">
            {block.uploadId ? t('block.videoUploaded') : t('block.videoNone')}
          </p>
          {videoError ? (
            <Notice tone="danger" live>
              {videoError}
            </Notice>
          ) : null}
          {errorText('.uploadId') ? (
            <p role="alert" className="text-sm text-danger">
              {errorText('.uploadId')}
            </p>
          ) : null}
          <Field
            label={`${t('block.caption')}${!matchedOther || matchedOther.type !== 'video' || matchedOther.caption.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
            error={errorText('.caption')}
          >
            <Input
              type="text"
              value={block.caption}
              onChange={(event) => {
                const value = event.target.value;
                mutateCurrent((draft) => {
                  if (draft.type === 'video') draft.caption = value;
                });
              }}
            />
          </Field>
        </>
      ) : null}

      {block.type === 'diagram' ? (
        <Card padding="sm" className="bg-page/40">
          <p className="text-xs text-muted">{t('block.diagramLabels')}</p>
        </Card>
      ) : null}
    </section>
  );
}
