import { Schema } from 'effect';
import { OrderId } from './OrderId';
import { OrderItemId } from './OrderItemId';
import { PositiveNumber } from './PositiveNumber';
import { ProductId } from './ProductId';

export const OrderItem = Schema.Struct({
  id: OrderItemId,
  orderId: OrderId,
  productId: ProductId,
  quantity: PositiveNumber,
  unitPrice: PositiveNumber,
});

export type OrderItem = typeof OrderItem.Type;
