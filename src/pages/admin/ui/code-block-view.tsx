import { Combobox } from '@base-ui/react/combobox';
import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { useState } from 'react';
import { bundledLanguagesInfo } from 'shiki';
import { css } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import { m } from '@/shared/i18n';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { useDraftField } from './draft-field';

interface Language {
  aliases: readonly string[];
  id: string;
  name: string;
}

const languages: Language[] = bundledLanguagesInfo
  .map(({ aliases, id, name }) => ({ aliases: aliases ?? [], id, name }))
  .toSorted((a, b) => a.name.localeCompare(b.name));

const styles = {
  caption: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'transparent',
    color: 'text.neutral.strong',
    flex: '1',
    minWidth: 'zero',
    outline: 'none',
    textStyle: 'block.caption',
  }),
  check: css({
    color: 'text.neutral.strong',
    height: 'icon',
    marginInlineStart: 'auto',
    width: 'icon',
  }),
  filter: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'bg.neutral.soft',
    borderRadius: 'field',
    color: 'text.neutral.strong',
    height: 'control',
    marginBlockEnd: 'xs',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
    width: 'full',
  }),
  frame: css({
    bg: 'bg.neutral.soft',
    borderRadius: 'lg',
    display: 'flex',
    flexDirection: 'column',
  }),
  head: css({
    alignItems: 'center',
    display: 'flex',
    gap: 'sm',
    paddingBlockStart: 'sm',
    paddingInlineEnd: 'sm',
    paddingInlineStart: 'md',
  }),
  item: css({
    '&[data-highlighted]': { bg: 'text.neutral.strong/7' },
    alignItems: 'center',
    borderRadius: 'field',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'sm',
    minHeight: 'option',
    outline: 'none',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
  }),
  itemId: css({ color: 'text.neutral.subtle', textStyle: 'meta.c1' }),
  popup: css({
    bg: 'bg.surface',
    borderRadius: 'panel',
    boxShadow: 'popup',
    outline: 'none',
    padding: 'xs',
    width: 'picker',
  }),
  pre: css({
    bg: 'transparent',
    margin: 'none',
    overflowX: 'auto',
    paddingBlockEnd: 'block.y',
    paddingBlockStart: 'xs',
    paddingInline: 'md',
  }),
  scroll: css({ maxHeight: 'picker.list' }),
  trigger: css({
    '& svg': { height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    borderRadius: 'full',
    color: 'text.neutral',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    flex: 'none',
    gap: 'xs',
    height: 'control.tiny',
    paddingInline: 'sm',
    stateLayer: 'base',
    textStyle: 'block.copy',
  }),
};

function attr(props: ReactNodeViewProps, name: string) {
  const value: unknown = props.node.attrs[name];
  return typeof value === 'string' ? value : '';
}

function labelOf(id: string) {
  return (
    languages.find((language) => language.id === id || language.aliases.includes(id))?.name ?? id
  );
}

export function CodeBlockView(props: ReactNodeViewProps) {
  const language = attr(props, 'language');
  const [query, setQuery] = useState('');
  const fileField = useDraftField(attr(props, 'file'), (file) => props.updateAttributes({ file }));
  return (
    <NodeViewWrapper className={styles.frame}>
      <div className={styles.head} contentEditable={false}>
        <input
          aria-label={m.editor_file()}
          autoComplete="off"
          className={styles.caption}
          {...fileField}
          placeholder={m.editor_file()}
          spellCheck={false}
        />
        <Combobox.Root
          filter={(item: Language, input: string) => {
            const words = input.trim().toLowerCase();
            return [item.id, item.name, ...item.aliases].some((name) =>
              name.toLowerCase().includes(words),
            );
          }}
          inputValue={query}
          items={languages}
          itemToStringLabel={(item: Language) => item.name}
          onInputValueChange={setQuery}
          onOpenChange={(open) => {
            if (!open) {
              setQuery('');
            }
          }}
          onValueChange={(item: Language | null) =>
            props.updateAttributes({ language: item?.id ?? null })
          }
          value={languages.find((item) => item.id === language) ?? null}
        >
          <Combobox.Trigger className={styles.trigger}>
            {language ? labelOf(language) : m.editor_language()}
            <ChevronDownIcon aria-hidden />
          </Combobox.Trigger>
          <Combobox.Portal>
            <Combobox.Positioner align="end" className={css({ zIndex: 'popup' })} sideOffset={6}>
              <Combobox.Popup className={styles.popup}>
                <Combobox.Input
                  aria-label={m.editor_language_find()}
                  className={styles.filter}
                  placeholder={m.editor_language_find()}
                  spellCheck={false}
                />
                <ScrollArea className={styles.scroll}>
                  <Combobox.List>
                    {(item: Language) => (
                      <Combobox.Item className={styles.item} key={item.id} value={item}>
                        {item.name}
                        <span className={styles.itemId}>{item.id}</span>
                        <Combobox.ItemIndicator className={css({ display: 'contents' })}>
                          <CheckIcon aria-hidden className={styles.check} />
                        </Combobox.ItemIndicator>
                      </Combobox.Item>
                    )}
                  </Combobox.List>
                </ScrollArea>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
      </div>
      <pre className={styles.pre}>
        <NodeViewContent<'code'> as="code" />
      </pre>
    </NodeViewWrapper>
  );
}
