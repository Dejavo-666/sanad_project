'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { MAX_SPEAK_TEXT_CHARS } from '../types';

export type SpeakButtonProps = {
  text: string;
  locale: LocaleCode;
  className?: string;
};

type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused';
type PlaybackMode = 'browser' | 'server' | null;

function findBrowserVoice(locale: LocaleCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const targetPrefix = locale.toLowerCase();
  const exact = voices.find((v) =>
    v.lang.toLowerCase().startsWith(targetPrefix),
  );
  return exact ?? null;
}

function trimToSentenceLimit(text: string, maxChars: number): string {
  if (text.length <= maxChars) {
    return text;
  }
  const slice = text.slice(0, maxChars);
  const sentenceMatch = /^([\s\S]*[.!?؟。])(?:\s|$)/.exec(slice);
  if (
    sentenceMatch &&
    sentenceMatch[1] &&
    sentenceMatch[1].length >= Math.floor(maxChars * 0.5)
  ) {
    return sentenceMatch[1].trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  if (lastSpace >= Math.floor(maxChars * 0.7)) {
    return slice.slice(0, lastSpace).trim();
  }
  return slice.trim();
}

export function SpeakButton({ text, locale, className }: SpeakButtonProps) {
  const t = useTranslations('expert.speak');
  const tClaims = useTranslations('claims');

  const [state, setState] = useState<PlaybackState>('idle');
  const [error, setError] = useState<string | null>(null);

  const modeRef = useRef<PlaybackMode>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  const prepareText = useCallback((): string => {
    const cleaned = text
      .replace(/\{\{check\}\}/g, tClaims('checkManualSpoken'))
      .replace(/\*\*/g, '')
      .replace(/^\s*-\s+/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
    return trimToSentenceLimit(cleaned, MAX_SPEAK_TEXT_CHARS);
  }, [text, tClaims]);

  const stopAll = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (modeRef.current === 'browser' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    modeRef.current = null;
    if (mountedRef.current) {
      setState('idle');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const handleVoicesChanged = () => {
      // Trigger voice list population in browsers that load voices asynchronously.
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
    };
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', handleVoicesChanged);
    }

    return () => {
      mountedRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.(
          'voiceschanged',
          handleVoicesChanged,
        );
      }
      stopAll();
    };
  }, [stopAll]);

  const handlePlay = async () => {
    setError(null);

    if (state === 'paused') {
      if (modeRef.current === 'browser' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
        setState('playing');
        return;
      }
      if (modeRef.current === 'server' && audioRef.current) {
        try {
          await audioRef.current.play();
          if (mountedRef.current) {
            setState('playing');
          }
        } catch {
          if (mountedRef.current) {
            setError(t('error'));
            setState('idle');
          }
        }
        return;
      }
    }

    const spoken = prepareText();
    if (spoken.length === 0) {
      return;
    }

    stopAll();

    const voice = findBrowserVoice(locale);
    if (voice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      modeRef.current = 'browser';
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.voice = voice;
      utterance.lang = voice.lang || (locale === 'ar' ? 'ar' : 'en');
      utterance.onend = () => {
        modeRef.current = null;
        if (mountedRef.current) {
          setState('idle');
        }
      };
      utterance.onerror = () => {
        modeRef.current = null;
        if (mountedRef.current) {
          setState('idle');
        }
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setState('playing');
      return;
    }

    // Fall back to POST /api/voice/speak when no browser voice exists for this language.
    setState('loading');
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ text: spoken, locale }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let message = t('error');
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) {
            message = payload.error.message;
          }
        } catch {
          // Use fallback error message.
        }
        if (mountedRef.current) {
          setError(message);
          setState('idle');
        }
        return;
      }

      const blob = await response.blob();
      if (!mountedRef.current || controller.signal.aborted) {
        return;
      }

      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      modeRef.current = 'server';

      audio.onended = () => {
        if (mountedRef.current) {
          stopAll();
        }
      };
      audio.onerror = () => {
        if (mountedRef.current) {
          setError(t('error'));
          stopAll();
        }
      };

      await audio.play();
      if (mountedRef.current) {
        setState('playing');
      }
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'name' in err &&
        (err as { name?: unknown }).name === 'AbortError'
      ) {
        return;
      }
      if (mountedRef.current) {
        setError(t('error'));
        setState('idle');
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const handlePause = () => {
    if (state !== 'playing') {
      return;
    }
    if (modeRef.current === 'browser' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setState('paused');
      return;
    }
    if (modeRef.current === 'server' && audioRef.current) {
      audioRef.current.pause();
      setState('paused');
    }
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {state === 'idle' || state === 'loading' ? (
        <Button
          type="button"
          variant="secondary"
          loading={state === 'loading'}
          onClick={() => void handlePlay()}
          data-testid="speak-play-button"
        >
          <Volume2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{state === 'loading' ? t('loading') : t('readAloud')}</span>
        </Button>
      ) : (
        <>
          {state === 'playing' ? (
            <Button
              type="button"
              variant="secondary"
              onClick={handlePause}
              data-testid="speak-pause-button"
            >
              <Pause aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('pause')}</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void handlePlay()}
              data-testid="speak-resume-button"
            >
              <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('resume')}</span>
            </Button>
          )}
          <Button
            type="button"
            variant="quiet"
            onClick={stopAll}
            data-testid="speak-stop-button"
          >
            <Square aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('stop')}</span>
          </Button>
        </>
      )}

      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
