import { Layer } from 'effect';
import { Schema } from 'effect';
import { OrderId } from './OrderId';
import { OrderIdGenerator } from './OrderIdGenerator';
import { succeed } from 'effect/Effect';

export const orderIdGeneratorTest = Layer.succeed(OrderIdGenerator, {
  generate: succeed(Schema.decodeUnknownSync(OrderId)('order-test-001')),
});
