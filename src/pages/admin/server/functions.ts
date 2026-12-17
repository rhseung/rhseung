import { createServerFn } from '@tanstack/react-start';
import { env } from 'cloudflare:workers';
import { z } from 'zod/mini';
import { listAdminContent, openD1 } from '@/shared/db/index.server';
import { adminKindIds } from '../model/kinds';
import { adminOverview, adminRows } from '../model/rows';
import { adminOnly } from './access';

export const getAdminOverview = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .handler(async () => adminOverview(await listAdminContent(openD1(env.DB))));

export const getAdminRows = createServerFn({ method: 'GET' })
  .middleware([adminOnly])
  .validator(z.object({ kind: z.enum(adminKindIds) }))
  .handler(async ({ data }) => adminRows(data.kind, await listAdminContent(openD1(env.DB))));
