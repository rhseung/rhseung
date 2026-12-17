import { Popover } from '@base-ui/react/popover';
import { Toolbar } from '@base-ui/react/toolbar';
import type { Editor } from '@tiptap/react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { useState } from 'react';
import { css } from 'styled-system/css';
import HighlighterIcon from '~icons/keyline-icons/highlighter';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { Menu } from '@/shared/ui/menu';

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const styles = {
  addressForm: css({ alignItems: 'center', display: 'flex', gap: 'xs' }),
  addressInput: css({
    _placeholder: { color: 'text.neutral.subtle' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    flex: '1',
    minWidth: 'zero',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
  }),
  addressPopup: css({
    bg: 'bg.surface',
    borderRadius: 'full',
    boxShadow: 'popup',
    cornerShape: 'round',
    outline: 'none',
    padding: 'xs',
    width: 'picker.address',
  }),
  bar: css({
    alignItems: 'center',
    bg: 'bg.surface',
    borderRadius: 'full',
    boxShadow: 'popup',
    cornerShape: 'round',
    display: 'flex',
    gap: 'segment.gap',
    padding: 'xs',
    width: 'fit',
  }),
  button: css({
    _disabled: { cursor: 'not-allowed', opacity: 'disabled' },
    '&[aria-pressed=true]': { bg: 'text.neutral.strong/9', color: 'text.neutral.strong' },
    '& svg': { flex: 'none', height: 'icon', width: 'icon' },
    alignItems: 'center',
    borderRadius: 'full',
    color: 'text.neutral',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    gap: 'xs',
    height: 'control',
    justifyContent: 'center',
    minWidth: 'control',
    paddingInline: 'sm',
    stateLayer: 'base',
    textStyle: 'control.tiny',
  }),
  marker: css({
    bg: 'bg.scheme.soft',
    borderColor: 'border.scheme',
    borderRadius: 'xs',
    borderWidth: 'hairline',
    flex: 'none',
    height: 'icon',
    width: 'icon',
  }),
  separator: css({
    alignSelf: 'center',
    bg: 'border.neutral',
    flex: 'none',
    height: '[16px]',
    marginInline: 'xs',
    width: 'hairline',
  }),
  swatch: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    flex: 'none',
    height: 'icon',
    width: 'icon',
  }),
};

export const toolStyles = { bar: styles.bar, separator: styles.separator, swatch: styles.swatch };

export function HighlightMenu({ editor }: { editor: Editor }) {
  const chain = () => editor.chain().focus();
  return (
    <ToolMenu trigger={<HighlighterIcon aria-label={m.editor_highlight()} />}>
      {hues.map(({ hue, label }) => (
        <Menu.Item key={hue} onClick={() => chain().setHighlight({ color: hue }).run()}>
          <span aria-hidden className={styles.marker} data-scheme={hue} />
          {label()}
        </Menu.Item>
      ))}
      <Menu.Separator />
      <Menu.Item onClick={() => chain().unsetHighlight().run()}>
        {m.editor_highlight_clear()}
      </Menu.Item>
    </ToolMenu>
  );
}

export const hues = [
  { hue: 'red', label: m.editor_color_red },
  { hue: 'orange', label: m.editor_color_orange },
  { hue: 'green', label: m.editor_color_green },
  { hue: 'blue', label: m.editor_color_blue },
  { hue: 'violet', label: m.editor_color_violet },
] as const;

export function AddressTool({
  current,
  icon: Glyph,
  label,
  onRemove,
  onSubmit,
}: {
  current?: string;
  icon: Icon;
  label: string;
  onRemove?: () => void;
  onSubmit: (address: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState('');
  const close = () => {
    setAddress('');
    setOpen(false);
  };
  return (
    <Popover.Root
      onOpenChange={(next) => {
        setOpen(next);
        setAddress(next ? (current ?? '') : '');
      }}
      open={open}
    >
      <Toolbar.Button
        aria-label={label}
        aria-pressed={current !== undefined}
        className={styles.button}
        render={<Popover.Trigger />}
        title={label}
      >
        <Glyph aria-hidden />
      </Toolbar.Button>
      <Popover.Portal>
        <Popover.Positioner className={css({ zIndex: 'popup' })} side="top" sideOffset={8}>
          <Popover.Popup className={styles.addressPopup}>
            <form
              className={styles.addressForm}
              onSubmit={(event) => {
                event.preventDefault();
                if (address.trim()) {
                  onSubmit(address.trim());
                }
                close();
              }}
            >
              <input
                aria-label={label}
                autoComplete="off"
                autoFocus
                className={styles.addressInput}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="https://"
                spellCheck={false}
                type="url"
                value={address}
              />
              {current !== undefined && onRemove ? (
                <Button
                  onClick={() => {
                    onRemove();
                    close();
                  }}
                  size="tiny"
                  type="button"
                >
                  {m.editor_link_remove()}
                </Button>
              ) : null}
              <Button size="tiny" type="submit" variant="solid">
                {current === undefined ? m.editor_apply() : m.editor_link_update()}
              </Button>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function Tool({
  active = false,
  disabled = false,
  icon: Glyph,
  label,
  onClick,
}: {
  active?: boolean;
  disabled?: boolean;
  icon: Icon;
  label: string;
  onClick: () => void;
}) {
  return (
    <Toolbar.Button
      aria-label={label}
      aria-pressed={active}
      className={styles.button}
      disabled={disabled}
      onClick={onClick}
      title={label}
    >
      <Glyph aria-hidden />
    </Toolbar.Button>
  );
}

export function ToolMenu({ children, trigger }: { children: ReactNode; trigger: ReactNode }) {
  return (
    <Menu.Root>
      <Toolbar.Button className={styles.button} render={<Menu.Trigger />}>
        {trigger}
      </Toolbar.Button>
      <Menu.Popup>{children}</Menu.Popup>
    </Menu.Root>
  );
}
