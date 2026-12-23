import type { IconGroup } from './group';

export function leadingWith(groups: IconGroup[], first: string[]) {
  const rank = ({ id }: IconGroup) => (first.includes(id) ? first.indexOf(id) : first.length);
  return groups.toSorted((a, b) => rank(a) - rank(b));
}

export function searchIcons(groups: IconGroup[], query: string) {
  const word = query.trim().toLowerCase();
  return groups.flatMap((group) => {
    const icons = group.icons.filter(({ id, label, words }) =>
      `${id.slice(id.indexOf(':') + 1)} ${label} ${words}`.toLowerCase().includes(word),
    );
    return icons.length > 0 ? [{ ...group, icons }] : [];
  });
}
