import { Schema } from 'effect';
import { OrderId } from './OrderId';
import { CustomerId } from './CustomerId';
import { PositiveAmount } from './PositiveAmount';

export const Order = Schema.Struct({
  id: OrderId,
  customerId: CustomerId,
  amount: PositiveAmount,
  currency: Schema.Literal('USD'),
  status: Schema.Literals(['pending', 'paid', 'cancelled']),
});

export type Order = typeof Order.Type;
