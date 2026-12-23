import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useId, useLayoutEffect, useRef } from 'react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';
import { ScrollArea } from '@/shared/ui/scroll-area';
import type { IconGroup } from '../../model/icon/group';
import { TintedIcon } from './icon-glyph';

const styles = {
  cell: css({
    '&[data-checked]': { bg: 'bg.neutral.soft', boxShadow: 'control.outline' },
    '& svg': { height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderRadius: 'field.tiny',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    focusRing: 'visible',
    height: 'picker.cell',
    justifyContent: 'center',
    stateLayer: 'base',
    width: 'picker.cell',
  }),
  cells: css({ display: 'grid', gridTemplateColumns: 'repeat(8, token(sizes.picker.cell))' }),
  empty: css({
    color: 'text.neutral',
    paddingBlock: 'lg',
    textAlign: 'center',
    textStyle: 'body.b3',
  }),
  group: css({ '& + &': { paddingBlockStart: 'xs' } }),
  heading: css({
    color: 'text.neutral',
    paddingBlock: 'xs',
    paddingInline: 'sm',
    textStyle: 'meta.c1',
  }),
  scroll: css({ '--scroll-fade': '40px', maxHeight: 'picker.iconList' }),
};

function IconSection({ group, hue, value }: { group: IconGroup; hue: Hue | null; value: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={styles.group}>
      <h3 className={styles.heading} id={id}>
        {group.label()}
      </h3>
      <div className={styles.cells}>
        {group.icons.map((entry) => (
          <Radio.Root
            aria-label={entry.label}
            className={styles.cell}
            key={entry.id}
            title={entry.label}
            value={entry.id}
          >
            <TintedIcon hue={entry.id === value ? hue : null} icon={entry.icon} />
          </Radio.Root>
        ))}
      </div>
    </section>
  );
}

export function IconGrid({
  groups,
  hue,
  onChange,
  value,
}: {
  groups: IconGroup[];
  hue: Hue | null;
  onChange: (icon: string) => void;
  value: string;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = viewport.current;
    const chosen = element?.querySelector<HTMLElement>('[data-checked]');
    if (element && chosen) {
      const top = chosen.getBoundingClientRect().top - element.getBoundingClientRect().top;
      element.scrollTop = top - (element.clientHeight - chosen.offsetHeight) / 2;
    }
  }, []);
  return (
    <ScrollArea className={styles.scroll} viewportRef={viewport}>
      {groups.length === 0 ? (
        <p className={styles.empty}>{m.editor_icon_none()}</p>
      ) : (
        <RadioGroup aria-label={m.editor_taxonomy_icon()} onValueChange={onChange} value={value}>
          {groups.map((group) => (
            <IconSection group={group} hue={hue} key={group.id} value={value} />
          ))}
        </RadioGroup>
      )}
    </ScrollArea>
  );
}
