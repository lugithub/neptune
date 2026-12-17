import type {
  DuplicateOrderItemError,
  OrderNotFoundError,
  OrderRepoError,
} from '@neptune/domain';
import type { EmptyOrderItemsError } from './EmptyOrderItemsError';

export type OrderServiceError =
  | EmptyOrderItemsError
  | OrderRepoError
  | OrderNotFoundError
  | DuplicateOrderItemError;
