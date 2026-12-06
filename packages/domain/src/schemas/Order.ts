import { Schema } from 'effect';
import { OrderId } from './OrderId';

export const Order = Schema.Struct({
  id: OrderId,
  customerId: Schema.String,
  amount: Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0)),
  currency: Schema.Literal('USD'),
  status: Schema.Literals(['pending', 'paid', 'cancelled']),
});

type Order = typeof Order.Type;
