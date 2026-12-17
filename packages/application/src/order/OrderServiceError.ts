import type {
  DuplicateOrderItemError,
  OrderNotFoundError,
  OrderRepoError,
} from '@neptune/domain';
import type { EmptyOrderItemsError } from './EmptyOrderItemsError';
import type { OrderItemOrderMismatchError } from './OrderItemOrderMismatchError';

export type OrderServiceError =
  | OrderItemOrderMismatchError
  | EmptyOrderItemsError
  | OrderRepoError
  | OrderNotFoundError
  | DuplicateOrderItemError;
