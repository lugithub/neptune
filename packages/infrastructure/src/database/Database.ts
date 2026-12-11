import { Service } from 'effect/Context';
import type postgres from 'postgres';

export interface IDatabase {
  readonly sql: ReturnType<typeof postgres>;
}

export class Database extends Service<Database, IDatabase>()('Database') {}
