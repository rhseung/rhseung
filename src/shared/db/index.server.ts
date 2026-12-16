import { drizzle } from 'drizzle-orm/d1';
import type { Database } from './database';

export function openD1(binding: D1Database): Database {
  return drizzle(binding);
}
