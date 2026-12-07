import { Schema } from 'effect';
import { CustomerId } from './CustomerId';
import { PositiveAmount } from './PositiveAmount';

export const NewOrder = Schema.Struct({
  customerId: CustomerId,
  amount: PositiveAmount,
  currency: Schema.Literal('USD'),
});

export type NewOrder = typeof NewOrder.Type;
