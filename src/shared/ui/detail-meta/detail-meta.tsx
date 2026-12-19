import type { ReactNode } from 'react';
import { css } from 'styled-system/css';
import type { Icon } from '@/shared/config/registries/section';

export interface DetailMetaItem {
  icon: Icon;
  id: string;
  label: ReactNode;
}

const row = css({
  color: 'text.neutral',
  columnGap: 'detail.card',
  display: 'flex',
  flexWrap: 'wrap',
  rowGap: 'control.gap',
  textStyle: 'detail.meta',
});

const item = css({
  '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
  alignItems: 'center',
  display: 'inline-flex',
  gap: 'control.gap',
});

export function DetailMeta({ items }: { items: DetailMetaItem[] }) {
  return (
    <div className={row}>
      {items.map(({ icon: ItemIcon, id, label }) => (
        <span className={item} key={id}>
          <ItemIcon aria-hidden />
          {label}
        </span>
      ))}
    </div>
  );
}
