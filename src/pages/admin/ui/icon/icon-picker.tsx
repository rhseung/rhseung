import { Popover } from '@base-ui/react/popover';
import { useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import SearchIcon from '~icons/keyline-icons/search';
import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';
import { TextField } from '@/shared/ui/form';
import { panel } from '@/shared/ui/panel';
import { touchTarget } from '@/shared/ui/touch-target';
import { iconGroups } from '../../model/icon/registry';
import { leadingWith, searchIcons } from '../../model/icon/search';
import { HueSwatches } from './hue-swatches';
import { IconGlyph } from './icon-glyph';
import { IconGrid } from './icon-grid';

const styles = {
  body: css({ display: 'flex', flexDirection: 'column', gap: 'sm', padding: 'xs' }),
  popup: css({ width: 'picker.icon' }),
  search: css({ '& input': { smDown: { fontSize: 'b1' } } }),
  tile: css({
    '&[data-popup-open]': { bg: 'border.neutral' },
    '& svg': { height: 'icon', width: 'icon' },
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'field',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    flex: 'none',
    focusRing: 'visible',
    height: 'field',
    justifyContent: 'center',
    stateLayer: 'base',
    width: 'field',
  }),
};

export function IconPicker({
  hue,
  icon,
  label,
  leading,
  onChange,
}: {
  hue: Hue | null;
  icon: string;
  label: string;
  leading: string[];
  onChange: (patch: { hue?: Hue | null; icon?: string }) => void;
}) {
  const [query, setQuery] = useState('');
  const popup = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  return (
    <Popover.Root onOpenChange={(open) => open && setQuery('')}>
      <Popover.Trigger
        aria-label={m.editor_icon_pick({ label })}
        className={cx(styles.tile, touchTarget)}
      >
        <IconGlyph hue={hue} id={icon} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          align="start"
          className={css({ zIndex: 'popup' })}
          collisionAvoidance={{ align: 'shift', side: 'shift' }}
          collisionPadding={12}
          sideOffset={6}
        >
          <Popover.Popup
            className={cx(panel, styles.popup)}
            initialFocus={(type) => (type === 'touch' ? popup.current : search.current)}
            ref={popup}
          >
            <div className={styles.body}>
              <div className={styles.search}>
                <TextField
                  aria-label={m.editor_icon_find()}
                  autoComplete="off"
                  icon={SearchIcon}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={m.editor_icon_find()}
                  ref={search}
                  size="compact"
                  spellCheck={false}
                  value={query}
                />
              </div>
              <HueSwatches onChange={(next) => onChange({ hue: next })} value={hue} />
              <IconGrid
                groups={searchIcons(leadingWith(iconGroups, leading), query)}
                hue={hue}
                onChange={(next) => onChange({ icon: next })}
                value={icon}
              />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
