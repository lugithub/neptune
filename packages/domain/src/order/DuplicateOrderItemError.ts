export class DuplicateOrderItemError extends Error {
  readonly _tag = 'DuplicateOrderItemError';

  constructor(options?: ErrorOptions) {
    super('An item with this product already exists in the order', options);
  }
}
