import { Console, Effect, pipe, Schedule } from 'effect';

export const charge = (count: number) => (amount: number) => {
  if (count === 3) {
    return 'payment-confirmed';
  }
  if (amount < 0) {
    throw new InvalidPaymentError({
      cause: new Error('Amount cannot be negative'),
    });
  }

  throw new PaymentProviderError({
    cause: new Error('Payment provider unavailable'),
  });
};

export const payment = (amount: number) => {
  let count = 0;
  return pipe(
    Effect.try({
      try: () => charge(count)(amount),
      catch: (e: unknown) =>
        e instanceof InvalidPaymentError || e instanceof PaymentProviderError
          ? e
          : new UnknownPaymentError({ cause: e }),
    }),

    Effect.tapError(e =>
      e._tag === 'PaymentProviderError' && count > 0
        ? Console.log(`Payment failed. Retrying ${count}`)
        : Effect.void,
    ),
    Effect.tapError(() => Effect.sync(() => ++count)),

    Effect.retry({
      schedule: pipe(Schedule.spaced('1 seconds'), Schedule.upTo({ times: 3 })),
      while: e => e._tag === 'PaymentProviderError',
    }),
  );
};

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
