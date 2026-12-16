import type {
  DuplicateOrderItemError,
  OrderNotFoundError,
  OrderRepoError,
} from '@neptune/domain';

export type OrderServiceError =
  | OrderRepoError
  | OrderNotFoundError
  | DuplicateOrderItemError;
