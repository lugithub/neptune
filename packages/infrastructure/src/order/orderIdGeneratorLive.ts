import { Effect, Layer } from 'effect';
import { Schema } from 'effect';
import { OrderId, OrderIdGenerator } from '@neptune/domain';
import { randomUUID } from 'node:crypto';

export const orderIdGeneratorLive = Layer.succeed(OrderIdGenerator, {
  generate: Effect.sync(() => Schema.decodeUnknownSync(OrderId)(randomUUID())),
});
