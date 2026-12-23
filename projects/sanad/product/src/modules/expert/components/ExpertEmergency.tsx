'use client';

import { useState } from 'react';
import type { LocaleCode } from '@/db/schema';
import { EmergencyBox } from '@/modules/safety/components/EmergencyBox';

/** Reads the flag from an answer or an error of the expert's message routes. */
async function emergencyIn(response: Response): Promise<boolean> {
  try {
    const payload = (await response.clone().json()) as {
      emergency?: unknown;
      error?: { details?: { emergency?: unknown } };
    };
    return payload.emergency === true || payload.error?.details?.emergency === true;
  } catch {
    return false;
  }
}

export function useExpertEmergency(initial: boolean) {
  const [shown, setShown] = useState(initial);
  const readEmergency = async (response: Response): Promise<void> => {
    const emergency = await emergencyIn(response);
    // An answer about something else closes the box; a failure never does.
    if (emergency || response.ok) setShown(emergency);
  };
  return { shown, readEmergency };
}

export function ExpertEmergency({
  shown,
  country,
  locale,
}: {
  shown: boolean;
  country: string | null;
  locale: LocaleCode;
}) {
  if (!shown) return null;
  return (
    <div role="alert" data-testid="expert-emergency">
      <EmergencyBox country={country} locale={locale} />
    </div>
  );
}
