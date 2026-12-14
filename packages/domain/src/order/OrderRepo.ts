import { type Effect } from 'effect';
import { type Order } from './Order';
import type { OrderId } from './OrderId';
import { Service } from 'effect/Context';
import type { OrderItem } from './OrderItem';
import type { PositiveNumber } from './PositiveNumber';

export interface IOrderRepo {
  readonly insert: (order: Order) => Effect.Effect<void, OrderRepoError>;
  readonly findById: (
    id: OrderId,
  ) => Effect.Effect<Order, OrderRepoError | OrderNotFoundError>;

  readonly addItems: (
    orderId: OrderId,
    items: OrderItem[],
    newTotalAmount: PositiveNumber,
  ) => Effect.Effect<void, OrderRepoError | OrderNotFoundError>;
}

export class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}

export class OrderRepoError extends Error {
  readonly _tag = 'OrderRepoError';

  constructor(message?: string, options?: ErrorOptions) {
    super(message || 'Order Repo Error', options);
  }
}
export class OrderNotFoundError extends Error {
  readonly _tag = 'OrderNotFoundError';

  constructor(message?: string, options?: ErrorOptions) {
    super(message || 'Order Not Found Error', options);
  }
}
