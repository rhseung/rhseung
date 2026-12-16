import type { SQLiteAsyncDatabase } from 'drizzle-orm/sqlite-core';

export type Database = SQLiteAsyncDatabase<'async' | 'sync', unknown>;
