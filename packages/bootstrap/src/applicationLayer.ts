import { Layer } from 'effect';
import { orderIdGeneratorLive, orderRepoLive } from '@neptune/infrastructure';
import { orderServiceLive } from '@neptune/application';

export const applicationLayer = Layer.provide(
  orderServiceLive,
  Layer.merge(orderRepoLive, orderIdGeneratorLive),
);
