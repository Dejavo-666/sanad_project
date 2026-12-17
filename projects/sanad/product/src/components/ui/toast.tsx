'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  CircleCheck,
  Info,
  OctagonAlert,
  TriangleAlert,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { IconButton } from './icon-button';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
};

type ToastRecord = Required<Pick<ToastOptions, 'title' | 'tone'>> & {
  id: string;
  description?: string;
};

const TONE_STYLES: Record<
  ToastTone,
  { border: string; iconBg: string; iconText: string }
> = {
  info: {
    border: 'border-s-info',
    iconBg: 'bg-info-soft',
    iconText: 'text-info',
  },
  success: {
    border: 'border-s-success',
    iconBg: 'bg-success-soft',
    iconText: 'text-success',
  },
  warning: {
    border: 'border-s-warning',
    iconBg: 'bg-warning-soft',
    iconText: 'text-warning',
  },
  danger: {
    border: 'border-s-danger',
    iconBg: 'bg-danger-soft',
    iconText: 'text-danger',
  },
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case 'success':
      return <CircleCheck aria-hidden="true" className="h-5 w-5" />;
    case 'warning':
      return <TriangleAlert aria-hidden="true" className="h-5 w-5" />;
    case 'danger':
      return <OctagonAlert aria-hidden="true" className="h-5 w-5" />;
    case 'info':
      return <Info aria-hidden="true" className="h-5 w-5" />;
  }
}

export type ToastProps = {
  title: string;
  description?: string;
  tone?: ToastTone;
  onDismiss?: () => void;
  className?: string;
};

export function Toast({
  title,
  description,
  tone = 'info',
  onDismiss,
  className,
}: ToastProps) {
  const t = useTranslations('ui');
  const style = TONE_STYLES[tone];

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 rounded-card border border-line border-s-4 bg-card p-3.5 text-start shadow-[var(--shadow-float)]',
        style.border,
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          style.iconBg,
          style.iconText,
        )}
      >
        <ToastIcon tone={tone} />
      </span>

      <div className="min-w-0 flex-1 py-0.5">
        <p className="text-sm font-semibold text-ink">{title}</p>
        {description ? (
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        ) : null}
      </div>

      {onDismiss ? (
        <IconButton
          label={t('actions.dismiss')}
          variant="quiet"
          onClick={onDismiss}
          className="shrink-0"
        >
          <X className="h-4 w-4" />
        </IconButton>
      ) : null}
    </div>
  );
}

type ToastContextValue = {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastRecord[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );
  const seqRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      tone = 'info',
      durationMs = 5000,
    }: ToastOptions): string => {
      seqRef.current += 1;
      const id = `toast-${seqRef.current}`;

      setItems((current) => [...current, { id, title, description, tone }]);

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          timersRef.current.delete(id);
          setItems((current) => current.filter((item) => item.id !== id));
        }, durationMs);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const contextValue = useMemo(
    () => ({ toast, dismiss }),
    [toast, dismiss],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col gap-2 sm:start-auto sm:end-4 sm:w-full sm:max-w-sm lg:bottom-6"
      >
        {items.map((item) => (
          <Toast
            key={item.id}
            title={item.title}
            description={item.description}
            tone={item.tone}
            onDismiss={() => dismiss(item.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return context;
}
