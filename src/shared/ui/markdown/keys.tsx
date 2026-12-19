import { css } from 'styled-system/css';
import { Kbd } from '@/shared/ui/kbd';
import type { KeysProps } from './elements';

const macKeys: Record<string, [glyph: string, name: string]> = {
  backspace: ['⌫', 'Backspace'],
  backtab: ['⇤', 'Shift Tab'],
  caps: ['⇪', 'Caps Lock'],
  cmd: ['⌘', 'Command'],
  ctrl: ['⌃', 'Control'],
  del: ['⌦', 'Delete'],
  down: ['↓', 'Down'],
  eject: ['⏏', 'Eject'],
  end: ['↘', 'End'],
  enter: ['↩', 'Return'],
  esc: ['esc', 'Escape'],
  fn: ['fn', 'Function'],
  home: ['↖', 'Home'],
  left: ['←', 'Left'],
  opt: ['⌥', 'Option'],
  pagedown: ['⇟', 'Page Down'],
  pageup: ['⇞', 'Page Up'],
  right: ['→', 'Right'],
  shift: ['⇧', 'Shift'],
  space: ['␣', 'Space'],
  tab: ['⇥', 'Tab'],
  up: ['↑', 'Up'],
  win: ['⊞', 'Windows'],
};

export const keyNames = Object.keys(macKeys);

export function keyCompletions(input: string) {
  const typing = input.split(/\s+/).at(-1)?.toLowerCase() ?? '';
  return typing ? keyNames.filter((name) => name.startsWith(typing) && name !== typing) : [];
}

const windowsKeys: Record<string, string> = {
  cmd: 'Win',
  ctrl: 'Ctrl',
  enter: 'Enter',
  esc: 'Esc',
  opt: 'Alt',
  shift: 'Shift',
};

const group = css({ '& > * + *': { marginInlineStart: 'segment.gap' }, whiteSpace: 'nowrap' });

export function keyLabel(key: string, os: string | undefined): { name?: string; text: string } {
  const windows = os === 'win' ? windowsKeys[key] : undefined;
  if (windows) {
    return { text: windows };
  }
  const mac = macKeys[key];
  if (mac) {
    return { name: mac[1], text: mac[0] };
  }
  return { text: key.length === 1 ? key.toUpperCase() : key };
}

export function Keys({ keys, os }: KeysProps) {
  const list = keys.split(/\s+/).filter(Boolean);
  return (
    <span className={group}>
      {list.map((key, index) => {
        const { name, text } = keyLabel(key, os);
        return (
          <Kbd aria-label={name} key={`${key}-${String(index)}`} title={name}>
            {text}
          </Kbd>
        );
      })}
    </span>
  );
}
