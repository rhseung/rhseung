import ShapesIcon from '~icons/keyline-icons/shapes';
import { develop } from './groups/develop';
import { device } from './groups/device';
import { link } from './groups/link';
import { logo } from './groups/logo';
import { other } from './groups/other';
import { research } from './groups/research';
import { tool } from './groups/tool';
import { writing } from './groups/writing';

export const iconGroups = [develop, device, tool, research, writing, other, link, logo];
export const defaultIcon = 'keyline-icons:shapes';

const icons = new Map(iconGroups.flatMap((group) => group.icons).map(({ icon, id }) => [id, icon]));

export function isIconId(id: string) {
  return icons.has(id);
}

export function iconOf(id: string) {
  return icons.get(id) ?? ShapesIcon;
}
