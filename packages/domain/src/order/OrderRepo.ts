import { type Effect } from 'effect';
import { type Order } from './Order';
import type { OrderId } from './OrderId';
import { Service } from 'effect/Context';

export interface IOrderRepo {
  readonly insert: (order: Order) => Effect.Effect<void, OrderRepoError>;
  readonly findById: (
    id: OrderId,
  ) => Effect.Effect<Order, OrderRepoError | OrderNotFoundError>;
}

export class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}

export class OrderRepoError extends Error {
  readonly _tag = 'OrderRepoError';
}
export class OrderNotFoundError extends Error {
  readonly _tag = 'OrderNotFoundError';
}
