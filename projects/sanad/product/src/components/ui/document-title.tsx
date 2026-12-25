'use client';

import { createContext, useContext, type ReactNode } from 'react';

const BrandNameContext = createContext('');

/** Set once in the layout: the app's name in the language of the page. */
export function BrandNameProvider({ name, children }: { name: string; children: ReactNode }) {
  return <BrandNameContext.Provider value={name}>{children}</BrandNameContext.Provider>;
}

/**
 * The title of the browser tab. React moves it into <head>. Every page needs
 * its own, or a screen reader says nothing when the page changes and open tabs
 * cannot be told apart. PageHeader already includes it; a page with its own
 * heading renders it next to that heading.
 */
export function DocumentTitle({ parts }: { parts: Array<string | undefined> }) {
  const brand = useContext(BrandNameContext);
  const shown = [...parts, brand].filter((part): part is string => Boolean(part?.trim()));
  return <title>{[...new Set(shown)].join(' · ')}</title>;
}
