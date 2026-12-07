import { Effect, Layer } from 'effect';
import { Schema } from 'effect';
import { OrderId } from './OrderId';
import { randomUUID } from 'node:crypto';
import { OrderIdGenerator } from './OrderIdGenerator';

export const orderIdGeneratorLive = Layer.succeed(OrderIdGenerator, {
  generate: Effect.sync(() => Schema.decodeUnknownSync(OrderId)(randomUUID())),
});
