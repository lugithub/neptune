import type {
  Order,
  OrderId,
  OrderIdGenerator,
  OrderItem,
  OrderRepo,
} from '@neptune/domain';
import { Service } from 'effect/Context';
import type { Effect } from 'effect/Effect';
import type { OrderServiceError } from './OrderServiceError';

export class OrderService extends Service<OrderService, IOrderService>()(
  'OrderService',
) {}

export interface IOrderService {
  readonly createOrder: (
    input: unknown,
  ) => Effect<Order, OrderServiceError, OrderIdGenerator>;

  readonly addItems: (
    orderId: OrderId,
    items: readonly OrderItem[],
  ) => Effect<Order, OrderServiceError, OrderIdGenerator>;
}
