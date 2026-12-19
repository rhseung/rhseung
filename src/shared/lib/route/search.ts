import { z } from 'zod/mini';

export const filterParam = z.catch(z.optional(z.string().check(z.minLength(1))), undefined);
