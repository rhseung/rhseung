import type { SvgIcon } from '../../../src/shared/db/content-types';
import { resolveIcon } from '../../icons';
import { useDrawing } from './drawing-context';

interface IconProps {
  ink: string;
  name: string;
  size: number;
  x: number;
  y: number;
}

export async function loadIcons(names: readonly string[]) {
  const entries = await Promise.all(
    [...new Set(names)].map(async (name) => [name, await resolveIcon(name)] as const),
  );
  return new Map<string, SvgIcon>(entries);
}

export function Icon({ ink, name, size, x, y }: IconProps) {
  const icon = useDrawing().icons.get(name);
  if (!icon) {
    throw new Error(`readme: icon ${name} was not loaded`);
  }
  return (
    <svg
      color={ink}
      dangerouslySetInnerHTML={{ __html: icon.body }}
      height={size}
      viewBox={icon.viewBox}
      width={size}
      x={x}
      y={y}
    />
  );
}
