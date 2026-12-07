import { Schema } from 'effect';
import { CustomerId } from './CustomerId';
import { PositiveAmount } from './PositiveAmount';

export const CreateOrder = Schema.Struct({
  customerId: CustomerId,
  amount: PositiveAmount,
  currency: Schema.Literal('USD'),
});

type CreateOrder = typeof CreateOrder.Type;
