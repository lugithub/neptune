import type { OrderId } from '@neptune/domain';

export class OrderItemOrderMismatchError extends Error {
  readonly _tag = 'OrderItemOrderMismatchError';

  constructor(
    readonly expectedOrderId: OrderId,
    readonly actualOrderIds: readonly OrderId[],
  ) {
    super('Order item orderId does not match the target order');
  }
}
