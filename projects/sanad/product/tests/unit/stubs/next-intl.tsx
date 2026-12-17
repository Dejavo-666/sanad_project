import { createContext, useContext, type ReactNode } from 'react';

type Messages = Record<string, unknown>;

type IntlContextValue = {
  locale: string;
  messages: Messages;
};

const IntlContext = createContext<IntlContextValue>({
  locale: 'en',
  messages: {},
});

export function NextIntlClientProvider({
  locale,
  messages,
  children,
}: {
  locale?: string;
  messages?: Messages;
  children?: ReactNode;
}) {
  return (
    <IntlContext.Provider
      value={{ locale: locale ?? 'en', messages: messages ?? {} }}
    >
      {children}
    </IntlContext.Provider>
  );
}

function lookupMessage(messages: Messages, key: string): string {
  const parts = key.split('.');
  let current: unknown = messages;
  for (const part of parts) {
    if (
      typeof current !== 'object' ||
      current === null ||
      !(part in current)
    ) {
      return key;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : key;
}

export function useLocale(): string {
  return useContext(IntlContext).locale;
}

export function useTranslations(namespace?: string) {
  const { messages } = useContext(IntlContext);
  return (key: string, values?: Record<string, string | number>): string => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    let text = lookupMessage(messages, fullKey);
    if (values) {
      for (const [name, value] of Object.entries(values)) {
        text = text.split(`{${name}}`).join(String(value));
      }
    }
    return text;
  };
}
