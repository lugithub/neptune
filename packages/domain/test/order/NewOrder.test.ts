import { describe, expect, it } from 'vitest';
import { Effect, Schema } from 'effect';
import { NewOrder } from '../../src/order/NewOrder';

describe('CreateOrder schema', () => {
  it('valid', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 99.5,
      currency: 'USD',
    };

    const order = Schema.decodeUnknownSync(NewOrder)(input);
    expect(order).toEqual(input);
  });

  it('invalid: customerId missing', () => {
    const input: unknown = {
      customerId: '',
      amount: 99.5,
      currency: 'USD',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid: amount negative', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: -99.5,
      currency: 'USD',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid: amount 0', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 0,
      currency: 'USD',
    };

    expect(isValid(input)).toEqual(false);
  });

  it('invalid: currency EUR', () => {
    const input: unknown = {
      customerId: 'customer-456',
      amount: 0,
      currency: 'EUR',
    };

    expect(isValid(input)).toEqual(false);
  });
});

const isValid = (input: unknown): boolean =>
  Effect.runSync(
    Schema.decodeUnknownEffect(NewOrder)(input).pipe(
      Effect.match({
        onFailure: () => false,
        onSuccess: () => true,
      }),
    ),
  );
