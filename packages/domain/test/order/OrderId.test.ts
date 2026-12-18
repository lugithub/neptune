import { describe, expect, it } from 'vitest';
import { Effect, Schema } from 'effect';
import { OrderId } from '../../src/order/OrderId';

describe('OrderId schema', () => {
  it('valid', () => {
    const input: unknown = 'order-123';

    const a: OrderId = Schema.decodeUnknownSync(OrderId)(input);
    expect(a).toEqual(input);
  });

  it('invalid', () => {
    const input: unknown = 123;

    const result = Schema.decodeUnknownEffect(OrderId)(input).pipe(
      Effect.match({
        onFailure: error => ({
          valid: false,
          error,
        }),
        onSuccess: order => ({
          valid: true,
          order,
        }),
      }),
    );
    expect(Effect.runSync(result).valid).toEqual(false);
  });

  it('invalid: whitespace', () => {
    const input: unknown = '        ';

    const result = Schema.decodeUnknownEffect(OrderId)(input).pipe(
      Effect.match({
        onFailure: error => ({
          valid: false,
          error,
        }),
        onSuccess: order => ({
          valid: true,
          order,
        }),
      }),
    );
    expect(Effect.runSync(result).valid).toEqual(false);
  });
});
