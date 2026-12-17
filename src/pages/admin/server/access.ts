import { createMiddleware } from '@tanstack/react-start';
import { setResponseStatus } from '@tanstack/react-start/server';

export const adminOnly = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const { isAdmin } = await import('./auth');
  if (!(await isAdmin())) {
    setResponseStatus(403);
    throw new Error('admin access required');
  }
  return next();
});
