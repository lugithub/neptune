import express, { type Express } from 'express';
import { applicationRuntime } from '@neptune/bootstrap';
import { OrderService } from '@neptune/application';
import { greetRun } from '@neptune/core';
import { Effect } from 'effect';
import { match } from 'effect/Effect';
import { pipe } from 'effect/Function';

export const app: Express = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/greet/:name', async (req, res) => {
  const greeting = await greetRun(req.params.name ?? 'world');
  res.json(greeting);
});

app.post('/order', async (req, res) => {
  applicationRuntime
    .runPromise(
      Effect.gen(function* () {
        const orderService = yield* OrderService;
        return yield* orderService.createOrder(req.body);
      }).pipe(
        match({
          onFailure: toHttpError,

          onSuccess: a => ({ status: 201, body: a }),
        }),
      ),
    )
    .then(r => res.status(r.status).json(r.body))
    .catch(e => pipe(e, toHttpError, r => res.status(r.status).json(r.body)));
});

const toHttpError = (e: unknown) => {
  if (
    typeof e === 'object' &&
    e !== null &&
    '_tag' in e &&
    (e._tag === 'CreateOrderError' || e._tag === 'OrderAmountTooLowError')
  ) {
    return {
      status: 400,
      body: {
        error:
          'message' in e && typeof e.message === 'string'
            ? e.message
            : 'Invalid order',
      },
    };
  }

  return {
    status: 500,
    body: { error: 'Internal server error' },
  };
};

// add Express error middleware
