'use client';

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { getFocusableElements, trapFocusOnTab } from './dialog';
import { IconButton } from './icon-button';

export type SheetSide = 'bottom' | 'end';

export type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  side?: SheetSide;
  closeOnBackdropClick?: boolean;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Sheet({
  open,
  onClose,
  title,
  description,
  side = 'bottom',
  closeOnBackdropClick = true,
  footer,
  children,
  className,
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const t = useTranslations('ui');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        openerRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        dialog.showModal();
        const focusables = getFocusableElements(dialog);
        const firstFocusable = focusables[0];
        if (firstFocusable) {
          firstFocusable.focus();
        } else {
          dialog.focus();
        }
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        opener.focus();
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (closeOnBackdropClick && event.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (open) {
          onClose();
        }
      }}
      onClick={handleBackdropClick}
      onKeyDown={(event) => trapFocusOnTab(event, dialogRef.current)}
      className={cn(
        'm-0 overflow-hidden bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]',
        side === 'bottom'
          ? 'fixed inset-x-0 top-auto bottom-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-card border-t border-line sm:mx-auto sm:max-w-xl sm:border-x'
          : 'fixed inset-y-0 start-auto end-0 ms-auto h-dvh max-h-dvh w-full max-w-md rounded-none border-s border-line',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-col',
          side === 'bottom' ? 'max-h-[85dvh]' : 'h-full',
        )}
      >
        {side === 'bottom' ? (
          <div className="flex justify-center pt-2.5" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-line" />
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold text-ink">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            ) : null}
          </div>
          <IconButton
            label={t('actions.close')}
            variant="quiet"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-page px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
