import { notFound } from '@tanstack/react-router';

export function notFoundError() {
  return Object.assign(new Error('Not found'), notFound());
}
