import type { Order, OrderId, OrderItem } from '@neptune/domain';
import { Service } from 'effect/Context';
import type { Effect } from 'effect/Effect';
import type { OrderServiceError } from './OrderServiceError';

export class OrderService extends Service<OrderService, IOrderService>()(
  'OrderService',
) {}

export interface IOrderService {
  readonly addItems: (
    orderId: OrderId,
    items: readonly OrderItem[],
  ) => Effect<Order, OrderServiceError, never>;
}
