import type {
  CreateOrderError,
  DuplicateOrderItemError,
  OrderAmountTooLowError,
  OrderNotFoundError,
  OrderRepoError,
} from '@neptune/domain';
import type { EmptyOrderItemsError } from './EmptyOrderItemsError';
import type { OrderItemOrderMismatchError } from './OrderItemOrderMismatchError';

export type OrderServiceError =
  | CreateOrderError
  | OrderAmountTooLowError
  | OrderItemOrderMismatchError
  | EmptyOrderItemsError
  | OrderRepoError
  | OrderNotFoundError
  | DuplicateOrderItemError;
