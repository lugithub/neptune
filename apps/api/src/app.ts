import express, { type Express } from 'express';
import { applicationRuntime } from '@neptune/bootstrap';
import { OrderService } from '@neptune/application';
import { greetRun } from '@neptune/core';
import { Effect } from 'effect';
import { errorMiddleware } from './errorMiddleware';

export const app: Express = express();
app.use(express.json());
app.use(errorMiddleware);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/greet/:name', async (req, res) => {
  const greeting = await greetRun(req.params.name ?? 'world');
  res.json(greeting);
});

app.post('/order', async (req, res, next) => {
  try {
    const order = await applicationRuntime.runPromise(
      Effect.gen(function* () {
        const orderService = yield* OrderService;
        return yield* orderService.createOrder(req.body);
      }),
    );
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});
