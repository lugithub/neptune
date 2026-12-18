import { describe, expect, it, vi } from 'vitest';
import { Effect, pipe } from 'effect';
import { payment } from '../../src/payment/paymentProvider';
import { catchTag, match, succeed, tap } from 'effect/Effect';

describe('paymentProvider', () => {
  it('map defect to PaymentProviderError', async () => {
    // const spy = vi.spyOn(console, 'log');

    await pipe(
      payment(1),
      match({
        onFailure: () =>
          Effect.sync(() => {
            throw 'expect to fail';
          }),
        onSuccess: a => succeed(expect(a).toEqual('payment-confirmed')),
      }),
      // tap(() =>
      //   Effect.sync(() => {
      //     throw 'expect to fail';
      //   }),
      // ),
      // catchTag('PaymentProviderError', e => {
      //   return succeed(expect(e._tag).toEqual('PaymentProviderError'));
      // }),
      Effect.runPromise,
    );

    // expect(spy).toHaveBeenCalled();
  });

  it('map defect to InvalidPaymentError', async () =>
    pipe(
      payment(-1),

      catchTag('InvalidPaymentError', e => {
        return succeed(expect(e._tag).toEqual('InvalidPaymentError'));
      }),
      Effect.runPromise,
    ));
});
