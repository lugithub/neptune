import { Effect } from 'effect';
import { Service } from 'effect/Context';
import type { OrderId } from './OrderId';

export interface IOrderIdGenerator {
  readonly generate: Effect.Effect<OrderId>;
}

export class OrderIdGenerator extends Service<
  OrderIdGenerator,
  IOrderIdGenerator
>()('OrderIdGenerator') {}
