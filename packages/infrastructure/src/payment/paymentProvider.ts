import { Effect, pipe, Schedule } from 'effect';

export const charge = (amount: number): void => {
  if (amount < 0) {
    throw new InvalidPaymentError({
      cause: new Error('Amount cannot be negative'),
    });
  }

  throw new PaymentProviderError({
    cause: new Error('Payment provider unavailable'),
  });
};

export const payment = (amount: number) =>
  pipe(
    Effect.try({
      try: () => charge(amount),
      catch: (e: unknown) =>
        e instanceof InvalidPaymentError || e instanceof PaymentProviderError
          ? e
          : new UnknownPaymentError({ cause: e }),
    }),

    Effect.retry({
      schedule: pipe(Schedule.spaced('1 seconds'), Schedule.upTo({ times: 3 })),

      while: e => e._tag === 'PaymentProviderError',
    }),
  );

export class PaymentProviderError extends Error {
  readonly _tag = 'PaymentProviderError';

  constructor(options: { cause: unknown }) {
    super('Payment prodiver operation failed', options);
  }
}

export class InvalidPaymentError extends Error {
  readonly _tag = 'InvalidPaymentError';

  constructor(options: { cause: unknown }) {
    super('invalid payment', options);
  }
}

export class UnknownPaymentError extends Error {
  readonly _tag = 'UnknowPaymentError';

  constructor(options: { cause: unknown }) {
    super('unknown error', options);
  }
}
