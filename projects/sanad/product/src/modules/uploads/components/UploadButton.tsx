'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
} from 'react';
import {
  Camera,
  RotateCw,
  Upload as UploadIcon,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, IconButton, Progress, Tech } from '@/components/ui';
import {
  LimitNotice,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import { limitErrorFromPayload } from '@/modules/plans/limit-error';
import { cn } from '@/lib/cn';
import {
  ALL_UPLOAD_KINDS,
  formatFileSize,
  getAcceptAttribute,
  MAX_IMAGE_DIMENSION,
  type Upload,
  type UploadIntent,
  type UploadKind,
} from '../types';

const MAX_CONCURRENT_UPLOADS = 3;
const VIDEO_POSTER_TIMEOUT_MS = 3_000;
const VIDEO_POSTER_MAX_DIM = 800;

type QueueStatus = 'queued' | 'preparing' | 'uploading' | 'error';

type QueueItem = {
  id: string;
  file: File;
  name: string;
  size: number;
  status: QueueStatus;
  progress: number;
  error: string | null;
};

export type UploadButtonProps = {
  onUploaded: (upload: Upload) => void;
  onError?: (message: string, fileName: string) => void;
  kinds?: readonly UploadKind[];
  multiple?: boolean;
  disabled?: boolean;
  intent?: UploadIntent;
  className?: string;
};

function canShrinkInBrowser(file: File): boolean {
  return (
    file.type === 'image/jpeg' ||
    file.type === 'image/png' ||
    file.type === 'image/webp'
  );
}

async function decodeImageDimensionsAndDraw(
  file: File,
): Promise<{ blob: Blob; name: string } | null> {
  if (typeof document === 'undefined') {
    return null;
  }

  let width = 0;
  let height = 0;
  let drawSource: CanvasImageSource | null = null;
  let cleanup: (() => void) | null = null;

  try {
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      drawSource = bitmap;
      cleanup = () => bitmap.close();
    } else {
      const objectUrl = URL.createObjectURL(file);
      cleanup = () => URL.revokeObjectURL(objectUrl);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('decode_failed'));
        element.src = objectUrl;
      });
      width = img.naturalWidth;
      height = img.naturalHeight;
      drawSource = img;
    }

    if (
      !drawSource ||
      width <= 0 ||
      height <= 0 ||
      (width <= MAX_IMAGE_DIMENSION && height <= MAX_IMAGE_DIMENSION)
    ) {
      return null;
    }

    const scale = Math.min(
      MAX_IMAGE_DIMENSION / width,
      MAX_IMAGE_DIMENSION / height,
    );
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (result) => resolve(result),
        outputType,
        outputType === 'image/jpeg' ? 0.85 : undefined,
      );
    });

    if (!blob || blob.size === 0) {
      return null;
    }

    return { blob, name: file.name };
  } catch {
    return null;
  } finally {
    cleanup?.();
  }
}

async function extractVideoPoster(
  file: File,
): Promise<{ poster: Blob | null; durationS: number | null }> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return { poster: null, durationS: null };
  }

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';

  try {
    return await new Promise<{ poster: Blob | null; durationS: number | null }>(
      (resolve) => {
        let settled = false;
        const finish = (value: {
          poster: Blob | null;
          durationS: number | null;
        }) => {
          if (settled) {
            return;
          }
          settled = true;
          clearTimeout(timeoutId);
          resolve(value);
        };

        const timeoutId = setTimeout(() => {
          finish({ poster: null, durationS: null });
        }, VIDEO_POSTER_TIMEOUT_MS);

        video.onerror = () => {
          finish({ poster: null, durationS: null });
        };

        video.onloadedmetadata = () => {
          const durationS =
            Number.isFinite(video.duration) && video.duration >= 0
              ? Math.round(video.duration)
              : null;
          const seekTarget =
            Number.isFinite(video.duration) && video.duration > 0
              ? Math.min(1, video.duration / 2)
              : 0;

          video.onseeked = () => {
            try {
              const vw = video.videoWidth;
              const vh = video.videoHeight;
              if (vw <= 0 || vh <= 0) {
                finish({ poster: null, durationS });
                return;
              }
              const scale = Math.min(
                1,
                VIDEO_POSTER_MAX_DIM / vw,
                VIDEO_POSTER_MAX_DIM / vh,
              );
              const canvas = document.createElement('canvas');
              canvas.width = Math.max(1, Math.round(vw * scale));
              canvas.height = Math.max(1, Math.round(vh * scale));
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                finish({ poster: null, durationS });
                return;
              }
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              canvas.toBlob(
                (blob) => finish({ poster: blob, durationS }),
                'image/jpeg',
                0.82,
              );
            } catch {
              finish({ poster: null, durationS });
            }
          };

          try {
            video.currentTime = seekTarget;
          } catch {
            finish({ poster: null, durationS });
          }
        };

        video.src = objectUrl;
      },
    );
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

function parseUploadResponse(
  rawText: string,
): { upload?: Upload; errorMessage?: string; limit?: LimitErrorInfo | null } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    const limit = limitErrorFromPayload(parsed);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }
    const obj = parsed as {
      upload?: Upload;
      error?: { message?: unknown };
    };
    const errorMessage =
      typeof obj.error?.message === 'string' ? obj.error.message : undefined;
    return {
      upload: obj.upload,
      errorMessage,
      limit,
    };
  } catch {
    return {};
  }
}

function makeQueueId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function UploadButton({
  onUploaded,
  onError,
  kinds = ALL_UPLOAD_KINDS,
  multiple = true,
  disabled = false,
  intent,
  className,
}: UploadButtonProps) {
  const t = useTranslations('uploads');
  const fileInputId = useId();
  const cameraInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<QueueItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);

  const itemsRef = useRef<QueueItem[]>([]);
  const activeIdsRef = useRef<Set<string>>(new Set());
  const cancelledIdsRef = useRef<Set<string>>(new Set());
  const xhrsRef = useRef<Map<string, XMLHttpRequest>>(new Map());
  const mountedRef = useRef(true);
  const onUploadedRef = useRef(onUploaded);
  const onErrorRef = useRef(onError);
  const intentRef = useRef(intent);
  const pumpRef = useRef<() => void>(() => {});

  useEffect(() => {
    onUploadedRef.current = onUploaded;
    onErrorRef.current = onError;
    intentRef.current = intent;
  }, [onUploaded, onError, intent]);

  useEffect(() => {
    mountedRef.current = true;
    const xhrs = xhrsRef.current;
    return () => {
      mountedRef.current = false;
      for (const xhr of xhrs.values()) {
        xhr.abort();
      }
      xhrs.clear();
    };
  }, []);

  const updateItems = useCallback(
    (updater: (prev: QueueItem[]) => QueueItem[]) => {
      const next = updater(itemsRef.current);
      itemsRef.current = next;
      if (mountedRef.current) {
        setItems(next);
      }
    },
    [],
  );

  const runItemUpload = useCallback(
    async (item: QueueItem) => {
      const itemId = item.id;
      activeIdsRef.current.add(itemId);

      updateItems((prev) =>
        prev.map((entry) =>
          entry.id === itemId
            ? { ...entry, status: 'preparing', progress: 0, error: null }
            : entry,
        ),
      );

      let uploadBlob: Blob = item.file;
      let posterBlob: Blob | null = null;
      let durationS: number | null = null;

      try {
        if (canShrinkInBrowser(item.file)) {
          const shrunk = await decodeImageDimensionsAndDraw(item.file);
          if (shrunk) {
            uploadBlob = shrunk.blob;
          }
        } else if (
          item.file.type.startsWith('video/') &&
          intentRef.current !== 'audio'
        ) {
          const extracted = await extractVideoPoster(item.file);
          posterBlob = extracted.poster;
          durationS = extracted.durationS;
        }
      } catch {
        // Fall back to original file when browser preparation cannot decode it.
      }

      if (cancelledIdsRef.current.has(itemId) || !mountedRef.current) {
        activeIdsRef.current.delete(itemId);
        pumpRef.current();
        return;
      }

      updateItems((prev) =>
        prev.map((entry) =>
          entry.id === itemId
            ? { ...entry, status: 'uploading', progress: 0 }
            : entry,
        ),
      );

      const formData = new FormData();
      formData.append('file', uploadBlob, item.name);
      if (intentRef.current === 'audio') {
        formData.append('intent', 'audio');
      }
      if (durationS !== null) {
        formData.append('durationS', String(durationS));
      }
      if (posterBlob) {
        formData.append('poster', posterBlob, 'poster.jpg');
      }

      await new Promise<void>((resolve) => {
        const xhr = new XMLHttpRequest();
        xhrsRef.current.set(itemId, xhr);

        xhr.upload.onprogress = (event) => {
          if (!event.lengthComputable || cancelledIdsRef.current.has(itemId)) {
            return;
          }
          const pct = Math.min(
            99,
            Math.max(0, Math.round((event.loaded / event.total) * 100)),
          );
          updateItems((prev) =>
            prev.map((entry) =>
              entry.id === itemId ? { ...entry, progress: pct } : entry,
            ),
          );
        };

        const handleFailure = (message: string) => {
          xhrsRef.current.delete(itemId);
          activeIdsRef.current.delete(itemId);
          if (!cancelledIdsRef.current.has(itemId)) {
            updateItems((prev) =>
              prev.map((entry) =>
                entry.id === itemId
                  ? { ...entry, status: 'error', error: message }
                  : entry,
              ),
            );
            onErrorRef.current?.(message, item.name);
          }
          resolve();
          pumpRef.current();
        };

        xhr.onload = () => {
          xhrsRef.current.delete(itemId);
          activeIdsRef.current.delete(itemId);

          if (cancelledIdsRef.current.has(itemId)) {
            resolve();
            pumpRef.current();
            return;
          }

          const parsed = parseUploadResponse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300 && parsed.upload) {
            updateItems((prev) => prev.filter((entry) => entry.id !== itemId));
            setLimitError(null);
            onUploadedRef.current(parsed.upload);
            resolve();
            pumpRef.current();
            return;
          }

          if (parsed.limit) {
            setLimitError(parsed.limit);
          }
          const message = parsed.errorMessage ?? t('errors.uploadFailed');
          updateItems((prev) =>
            prev.map((entry) =>
              entry.id === itemId
                ? { ...entry, status: 'error', error: message }
                : entry,
            ),
          );
          onErrorRef.current?.(message, item.name);
          resolve();
          pumpRef.current();
        };

        xhr.onerror = () => handleFailure(t('errors.networkError'));
        xhr.onabort = () => {
          xhrsRef.current.delete(itemId);
          activeIdsRef.current.delete(itemId);
          resolve();
          pumpRef.current();
        };

        xhr.open('POST', '/api/uploads', true);
        xhr.send(formData);
      });
    },
    [t, updateItems],
  );

  const pumpQueue = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }

    while (activeIdsRef.current.size < MAX_CONCURRENT_UPLOADS) {
      const next = itemsRef.current.find(
        (entry) =>
          entry.status === 'queued' &&
          !activeIdsRef.current.has(entry.id) &&
          !cancelledIdsRef.current.has(entry.id),
      );
      if (!next) {
        break;
      }
      void runItemUpload(next);
    }
  }, [runItemUpload]);

  useEffect(() => {
    pumpRef.current = pumpQueue;
  }, [pumpQueue]);

  const enqueueFiles = useCallback(
    (incoming: File[]) => {
      if (disabled || incoming.length === 0) {
        return;
      }

      const selected = multiple ? incoming : incoming.slice(0, 1);
      const nextItems: QueueItem[] = selected.map((file) => ({
        id: makeQueueId(),
        file,
        name: file.name || 'upload',
        size: file.size,
        status: 'queued',
        progress: 0,
        error: null,
      }));

      updateItems((prev) => [...prev, ...nextItems]);
      pumpQueue();
    },
    [disabled, multiple, pumpQueue, updateItems],
  );

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    enqueueFiles(fileList);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    if (!dragging) {
      setDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (
      event.currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      return;
    }
    setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) {
      return;
    }
    const dropped = Array.from(event.dataTransfer.files);
    enqueueFiles(dropped);
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }
    const pastedFiles = Array.from(event.clipboardData.files);
    if (pastedFiles.length > 0) {
      event.preventDefault();
      enqueueFiles(pastedFiles);
    }
  };

  const handleRetry = (id: string) => {
    cancelledIdsRef.current.delete(id);
    updateItems((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? { ...entry, status: 'queued', progress: 0, error: null }
          : entry,
      ),
    );
    pumpQueue();
  };

  const handleRemoveQueueItem = (id: string) => {
    cancelledIdsRef.current.add(id);
    const activeXhr = xhrsRef.current.get(id);
    if (activeXhr) {
      activeXhr.abort();
      xhrsRef.current.delete(id);
    }
    updateItems((prev) => prev.filter((entry) => entry.id !== id));
  };

  const effectiveKinds = kinds.length > 0 ? kinds : ALL_UPLOAD_KINDS;
  const acceptsImages = effectiveKinds.includes('image');
  const acceptAttr = getAcceptAttribute(effectiveKinds);

  return (
    <div
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onPaste={handlePaste}
      className={cn(
        'flex flex-col gap-3 rounded-card border border-dashed p-4 text-start transition-colors duration-150',
        dragging
          ? 'border-primary bg-primary-soft'
          : 'border-line bg-card',
        className,
      )}
    >
      <input
        id={fileInputId}
        ref={fileInputRef}
        data-testid="upload-file-input"
        type="file"
        accept={acceptAttr}
        multiple={multiple}
        disabled={disabled}
        aria-label={multiple ? t('button.chooseFiles') : t('button.chooseFile')}
        tabIndex={-1}
        onChange={handleFileInputChange}
        className="hidden"
      />

      {acceptsImages ? (
        <input
          id={cameraInputId}
          ref={cameraInputRef}
          data-testid="upload-camera-input"
          type="file"
          accept="image/*"
          capture="environment"
          disabled={disabled}
          aria-label={t('button.takePhoto')}
          tabIndex={-1}
          onChange={handleFileInputChange}
          className="hidden"
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="primary"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {multiple ? t('button.chooseFiles') : t('button.chooseFile')}
          </span>
        </Button>

        {acceptsImages ? (
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('button.takePhoto')}</span>
          </Button>
        ) : null}
      </div>

      <p className="text-sm text-muted">
        {dragging ? t('button.dropActive') : t('button.dropHint')}
      </p>
      <p className="text-xs text-muted">{t('button.limitsHint')}</p>

      {limitError ? <LimitNotice {...limitError} /> : null}

      {items.length > 0 ? (
        <ul className="flex flex-col gap-2.5 border-t border-line pt-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-control border border-line bg-page p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    <Tech>{item.name}</Tech>
                  </p>
                  <p className="text-xs text-muted">
                    <Tech>{formatFileSize(item.size)}</Tech>
                    {item.status !== 'error' ? (
                      <>
                        {' · '}
                        {item.status === 'preparing'
                          ? t('button.preparing')
                          : item.status === 'queued'
                            ? t('button.queued')
                            : t('button.uploading', { name: item.name })}
                      </>
                    ) : null}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {item.status === 'error' ? (
                    <Button
                      variant="secondary"
                      onClick={() => handleRetry(item.id)}
                    >
                      <RotateCw aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{t('button.retry')}</span>
                    </Button>
                  ) : null}

                  <IconButton
                    label={
                      item.status === 'error'
                        ? t('button.remove', { name: item.name })
                        : t('button.cancel', { name: item.name })
                    }
                    variant="quiet"
                    onClick={() => handleRemoveQueueItem(item.id)}
                  >
                    <X className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>

              {item.status === 'uploading' ||
              item.status === 'preparing' ||
              item.status === 'queued' ? (
                <Progress
                  value={item.progress}
                  label={t('button.uploading', { name: item.name })}
                  showValue
                  size="sm"
                />
              ) : null}

              {item.status === 'error' && item.error ? (
                <p role="alert" className="text-xs font-medium text-danger">
                  {item.error}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
