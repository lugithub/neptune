import { describe, expect, it } from 'vitest';
import { Effect, pipe } from 'effect';
import { payment } from './paymentProvider';
import { catchTag, succeed } from 'effect/Effect';

describe('paymentProvider', () => {
  it('map defect to PaymentProviderError', async () =>
    pipe(
      payment(1),
      catchTag('PaymentProviderError', e => {
        return succeed(expect(e._tag).toEqual('PaymentProviderError'));
      }),
      Effect.runPromise,
    ));

  it('map defect to InvalidPaymentError', async () =>
    pipe(
      payment(0),
      catchTag('InvalidPaymentError', e => {
        return succeed(expect(e._tag).toEqual('InvalidPaymentError'));
      }),
      Effect.runPromise,
    ));
});
