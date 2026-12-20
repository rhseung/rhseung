import { token } from '../../../styled-system/tokens';
import type { TokenPath } from '../../../styled-system/types/tokens';

function read(path: TokenPath, unit: string) {
  const value = token(path);
  if (!value.endsWith(unit) || Number.isNaN(Number.parseFloat(value))) {
    throw new Error(`readme: token ${path} is ${value}, not a ${unit || 'plain'} number`);
  }
  return Number.parseFloat(value);
}

export const px = (path: TokenPath) => read(path, 'px');
export const em = (path: TokenPath) => read(path, 'em');
export const plain = (path: TokenPath) => read(path, '');
