import { Effect } from 'effect';
import { getinitCount, job } from './job';

await Effect.runPromise(job);

console.log(getinitCount());
// await Effect.runPromise(job);
