import { type Effect } from 'effect';
import { type Order } from './Order';
import type { OrderId } from './OrderId';
import { Service } from 'effect/Context';
import type { OrderItem } from './OrderItem';
import type { OrderRepoError } from './OrderRepoError';
import type { OrderNotFoundError } from './OrderNotFoundError';
import type { DuplicateOrderItemError } from './DuplicateOrderItemError';
import type { OrderIdGenerator } from './OrderIdGenerator';

export interface IOrderRepo {
  readonly insert: (order: Order) => Effect.Effect<void, OrderRepoError>;

  readonly findById: (
    id: OrderId,
  ) => Effect.Effect<
    Order,
    OrderRepoError | OrderNotFoundError,
    OrderIdGenerator
  >;

  readonly addItems: (
    orderId: OrderId,
    items: readonly OrderItem[],
  ) => Effect.Effect<
    void,
    OrderRepoError | OrderNotFoundError | DuplicateOrderItemError
  >;
}

export class OrderRepo extends Service<OrderRepo, IOrderRepo>()('OrderRepo') {}
