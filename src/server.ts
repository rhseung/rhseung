import handler from '@tanstack/react-start/server-entry';
import { paraglideMiddleware } from '@/shared/i18n/index.server';

export default {
  fetch(request: Request) {
    return paraglideMiddleware(request, () => handler.fetch(request));
  },
};
