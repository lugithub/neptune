import { ManagedRuntime } from 'effect';
import { applicationLayer } from './applicationLayer';

export const applicationRuntime = ManagedRuntime.make(applicationLayer);

export const shutdown = () => applicationRuntime.dispose();
