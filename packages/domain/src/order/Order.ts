import { OrderItem } from './OrderItem';
import { Schema } from 'effect';
import { OrderId } from './OrderId';
import { NewOrder } from './NewOrder';

export const Order = Schema.Struct({
  ...NewOrder.fields,
  id: OrderId,
  status: Schema.Literals(['pending', 'paid', 'cancelled']),
  items: Schema.Array(OrderItem),
});

export type Order = typeof Order.Type;
