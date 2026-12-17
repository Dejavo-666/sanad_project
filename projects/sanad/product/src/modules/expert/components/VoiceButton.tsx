'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Notice, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { MAX_VOICE_RECORDING_SECONDS } from '../types';

export type VoiceButtonProps = {
  locale: LocaleCode;
  disabled?: boolean;
  onTranscribed: (text: string) => void;
  className?: string;
};

type RecordingState = 'idle' | 'recording' | 'transcribing';

const PREFERRED_MIME_TYPES: readonly { mime: string; ext: string }[] = [
  { mime: 'audio/webm;codecs=opus', ext: 'webm' },
  { mime: 'audio/webm', ext: 'webm' },
  { mime: 'audio/mp4', ext: 'm4a' },
  { mime: 'audio/ogg;codecs=opus', ext: 'ogg' },
  { mime: 'audio/ogg', ext: 'ogg' },
];

export function pickSupportedAudioMime(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === 'undefined') {
    return null;
  }
  for (const candidate of PREFERRED_MIME_TYPES) {
    if (
      typeof MediaRecorder.isTypeSupported === 'function' &&
      MediaRecorder.isTypeSupported(candidate.mime)
    ) {
      return candidate;
    }
  }
  return { mime: '', ext: 'webm' };
}

function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function isPermissionError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('name' in error)) {
    return false;
  }
  const name = String((error as { name?: unknown }).name ?? '');
  return (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError'
  );
}

export function VoiceButton({
  locale,
  disabled = false,
  onTranscribed,
  className,
}: VoiceButtonProps) {
  const t = useTranslations('expert.voice');

  const [state, setState] = useState<RecordingState>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const startedAtRef = useRef<number>(0);
  const chosenExtRef = useRef<string>('webm');
  const mountedRef = useRef(true);
  const onTranscribedRef = useRef(onTranscribed);

  useEffect(() => {
    onTranscribedRef.current = onTranscribed;
  }, [onTranscribed]);

  const releaseMedia = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    recorderRef.current = null;
    if (mountedRef.current) {
      setLevel(0);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore stop errors on unmount.
        }
      }
      releaseMedia();
    };
  }, [releaseMedia]);

  const uploadAndTranscribe = useCallback(
    async (blob: Blob, durationS: number, ext: string) => {
      if (!mountedRef.current) {
        return;
      }
      setState('transcribing');
      setError(null);

      try {
        const formData = new FormData();
        formData.append('file', blob, `voice-note.${ext}`);
        formData.append('intent', 'audio');
        formData.append('durationS', String(Math.max(1, Math.round(durationS))));

        const uploadResponse = await fetch('/api/uploads', {
          method: 'POST',
          headers: { 'x-locale': locale },
          body: formData,
        });

        if (!uploadResponse.ok) {
          let message = t('transcribeError');
          try {
            const payload = (await uploadResponse.json()) as {
              error?: { message?: string };
            };
            if (payload.error?.message) {
              message = payload.error.message;
            }
          } catch {
            // Use fallback.
          }
          if (mountedRef.current) {
            setError(message);
            setState('idle');
          }
          return;
        }

        const uploaded = (await uploadResponse.json()) as {
          upload?: { id?: string };
        };
        const uploadId = uploaded.upload?.id;
        if (!uploadId) {
          if (mountedRef.current) {
            setError(t('transcribeError'));
            setState('idle');
          }
          return;
        }

        const transcribeResponse = await fetch('/api/voice/transcribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ uploadId }),
        });

        if (!transcribeResponse.ok) {
          let message = t('transcribeError');
          try {
            const payload = (await transcribeResponse.json()) as {
              error?: { message?: string };
            };
            if (payload.error?.message) {
              message = payload.error.message;
            }
          } catch {
            // Use fallback.
          }
          if (mountedRef.current) {
            setError(message);
            setState('idle');
          }
          return;
        }

        const transcribed = (await transcribeResponse.json()) as {
          text?: string;
        };
        const text = typeof transcribed.text === 'string' ? transcribed.text.trim() : '';

        if (!mountedRef.current) {
          return;
        }

        if (text.length === 0) {
          setError(t('emptyTranscript'));
        } else {
          onTranscribedRef.current(text);
        }
        setState('idle');
      } catch {
        if (mountedRef.current) {
          setError(t('transcribeError'));
          setState('idle');
        }
      }
    },
    [locale, t],
  );

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        releaseMedia();
        if (mountedRef.current) {
          setState('idle');
        }
      }
    }
  }, [releaseMedia]);

  const startRecording = async () => {
    setError(null);
    setPermissionDenied(false);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError(t('unsupported'));
      return;
    }

    const chosen = pickSupportedAudioMime();
    if (!chosen) {
      setError(t('unsupported'));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        return;
      }

      streamRef.current = stream;
      chunksRef.current = [];
      chosenExtRef.current = chosen.ext;
      startedAtRef.current = Date.now();
      setElapsedSeconds(0);

      // Audio level meter via Web Audio API AnalyserNode.
      if (typeof AudioContext !== 'undefined') {
        try {
          const ctx = new AudioContext();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const updateLevel = () => {
            if (!mountedRef.current || !audioCtxRef.current) {
              return;
            }
            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i += 1) {
              const centered = ((dataArray[i] ?? 128) - 128) / 128;
              sum += centered * centered;
            }
            const rms = Math.sqrt(sum / Math.max(1, dataArray.length));
            setLevel(Math.min(100, Math.round(rms * 280)));
            rafRef.current = requestAnimationFrame(updateLevel);
          };
          rafRef.current = requestAnimationFrame(updateLevel);
        } catch {
          // Continue recording without level meter if AudioContext fails.
        }
      }

      const recorder =
        chosen.mime.length > 0
          ? new MediaRecorder(stream, { mimeType: chosen.mime })
          : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const elapsed = (Date.now() - startedAtRef.current) / 1000;
        const chunks = chunksRef.current;
        const mimeType =
          recorder.mimeType || chosen.mime || 'audio/webm';
        const ext = chosenExtRef.current;
        releaseMedia();

        if (!mountedRef.current) {
          return;
        }

        if (chunks.length === 0) {
          setState('idle');
          return;
        }

        const blob = new Blob(chunks, { type: mimeType });
        void uploadAndTranscribe(blob, elapsed, ext);
      };

      recorder.onerror = () => {
        releaseMedia();
        if (mountedRef.current) {
          setError(t('recordError'));
          setState('idle');
        }
      };

      recorder.start(250);
      setState('recording');

      timerRef.current = setInterval(() => {
        const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
        if (mountedRef.current) {
          setElapsedSeconds(secs);
        }
        if (secs >= MAX_VOICE_RECORDING_SECONDS) {
          stopRecording();
        }
      }, 250);
    } catch (err) {
      releaseMedia();
      if (isPermissionError(err)) {
        setPermissionDenied(true);
      } else {
        setError(t('recordError'));
      }
      setState('idle');
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-2">
        {state === 'recording' ? (
          <Button
            type="button"
            variant="danger"
            onClick={stopRecording}
            data-testid="voice-stop-button"
          >
            <Square aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('stopRecording')}</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            disabled={disabled || state === 'transcribing'}
            loading={state === 'transcribing'}
            onClick={() => void startRecording()}
            data-testid="voice-record-button"
          >
            <Mic aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>
              {state === 'transcribing' ? t('transcribing') : t('record')}
            </span>
          </Button>
        )}

        {state === 'recording' ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-control border border-danger/30 bg-danger-soft px-3 py-1.5"
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 animate-pulse rounded-full bg-danger"
            />
            <span className="text-xs font-medium text-danger">
              {t('recording')}
            </span>
            <span className="font-mono text-xs text-ink">
              <Tech mono>
                {t('timer', {
                  elapsed: formatSeconds(elapsedSeconds),
                  max: formatSeconds(MAX_VOICE_RECORDING_SECONDS),
                })}
              </Tech>
            </span>
            <div
              role="meter"
              aria-label={t('levelLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={level}
              className="h-2 w-16 overflow-hidden rounded-full bg-card"
            >
              <div
                className="h-full rounded-full bg-danger transition-[width] duration-100"
                style={{ width: `${Math.max(8, level)}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      {permissionDenied ? (
        <Notice tone="warning" title={t('permissionDeniedTitle')} live>
          {t('permissionDenied')}
        </Notice>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
