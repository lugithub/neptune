import { Layer } from 'effect';
import { Schema } from 'effect';
import { OrderId } from './OrderId';
import { OrderIdGenerator } from './OrderIdGenerator';
import { succeed, sync, tap } from 'effect/Effect';

let counter = 0;
export const orderIdGeneratorTest = Layer.succeed(OrderIdGenerator, {
  generate: sync(() =>
    Schema.decodeUnknownSync(OrderId)(`order-test-00${++counter}`),
  ),
});

export const orderIdGeneratorTest2 = (f: () => void) =>
  Layer.succeed(OrderIdGenerator, {
    generate: succeed(Schema.decodeUnknownSync(OrderId)('order-test-001')).pipe(
      tap(() => sync(f)),
    ),
  });

export const orderIdGeneratorTest3 = Layer.succeed(OrderIdGenerator, {
  generate: succeed(
    Schema.decodeUnknownSync(OrderId)('6bf7cfc4-1b36-4118-9b30-de1b5fd17f8b'),
  ),
});
