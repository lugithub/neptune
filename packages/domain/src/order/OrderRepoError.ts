export class OrderRepoError extends Error {
  readonly _tag = 'OrderRepoError';

  constructor(message?: string, options?: ErrorOptions) {
    super(message || 'Order Repo Error', options);
  }
}
