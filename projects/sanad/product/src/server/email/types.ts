export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

/**
 * One way of sending email. To use another service, write a new driver and add
 * it to getEmailDriver() in drivers.ts.
 */
export interface EmailDriver {
  name: string;
  /** Throws EmailError when the message was not accepted. */
  send(message: EmailMessage, messageId: string): Promise<void>;
}

/** The reason is a short code: it goes to the log, so it never holds an address or a link. */
export class EmailError extends Error {
  readonly reason: string;
  /** True when trying again later may help. */
  readonly retry: boolean;

  constructor(reason: string, retry: boolean) {
    super(reason);
    this.name = 'EmailError';
    this.reason = reason;
    this.retry = retry;
  }
}
