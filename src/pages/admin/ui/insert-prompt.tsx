import { Popover } from '@base-ui/react/popover';
import type { Editor } from '@tiptap/react';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { Kbd } from '@/shared/ui/kbd';
import { keyCompletions, keyLabel, Keys } from '@/shared/ui/markdown';
import { ScrollArea } from '@/shared/ui/scroll-area';

export type PromptKind = 'keys' | 'note';

const styles = {
  actions: css({ alignItems: 'center', display: 'flex', gap: 'sm' }),
  empty: css({
    color: 'text.neutral',
    paddingBlock: 'sm',
    paddingInline: 'control.inline.tiny',
    textStyle: 'body.b3',
  }),
  field: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    color: 'text.neutral.strong',
    cornerShape: 'round',
    height: 'control',
    outline: 'none',
    paddingInline: 'control.inline',
    textStyle: 'body.b3',
    width: 'full',
  }),
  form: css({ display: 'flex', flexDirection: 'column', gap: 'sm' }),
  list: css({ display: 'flex', flexDirection: 'column', maxHeight: 'picker.list' }),
  option: css({
    '&:is(:hover, [data-active])': { bg: 'text.neutral.strong/7' },
    alignItems: 'center',
    borderRadius: 'md',
    color: 'text.neutral.strong',
    cursor: 'pointer',
    display: 'flex',
    gap: 'sm',
    minHeight: 'option',
    paddingBlock: 'xs',
    paddingInline: 'control.inline',
    textAlign: 'start',
    textStyle: 'body.b3',
    width: 'full',
  }),
  optionKey: css({ marginInlineStart: 'auto' }),
  optionSlug: css({ color: 'text.neutral.subtle', textStyle: 'meta.c1' }),
  popup: css({
    bg: 'bg.surface',
    borderRadius: '2xl',
    boxShadow: 'popup',
    outline: 'none',
    padding: 'sm',
    width: 'picker.wide',
  }),
  preview: css({ flex: '1', minWidth: 'zero', paddingInlineStart: 'control.inline' }),
};

function KeysForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  const [keys, setKeys] = useState('');
  const [active, setActive] = useState(0);
  const completions = keyCompletions(keys);
  const settled = completions.length > 0 ? keys.replace(/\S*$/, '') : keys;
  const complete = (name: string) => {
    setKeys(keys.replace(/\S*$/, `${name} `));
    setActive(0);
    field.current?.focus();
  };
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        if (keys.trim()) {
          editor
            .chain()
            .focus()
            .insertContent({ attrs: { keys: keys.trim(), os: '' }, type: 'keys' })
            .run();
        }
        onDone();
      }}
    >
      <input
        aria-label={m.editor_keys()}
        autoComplete="off"
        autoFocus
        className={styles.field}
        onChange={(event) => {
          setKeys(event.target.value);
          setActive(0);
        }}
        onKeyDown={(event) => {
          const count = completions.length;
          const chosen = completions[active];
          if (count > 0 && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault();
            setActive((active + (event.key === 'ArrowDown' ? 1 : count - 1)) % count);
          } else if (chosen && (event.key === 'Tab' || event.key === 'Enter')) {
            event.preventDefault();
            complete(chosen);
          }
        }}
        placeholder="cmd shift p"
        ref={field}
        spellCheck={false}
        value={keys}
      />
      {completions.length > 0 ? (
        <ScrollArea className={styles.list}>
          {completions.map((name, index) => {
            const { name: spoken, text } = keyLabel(name, undefined);
            return (
              <button
                className={styles.option}
                data-active={index === active ? '' : undefined}
                key={name}
                onClick={() => complete(name)}
                type="button"
              >
                {name}
                {spoken && spoken.toLowerCase() !== name ? (
                  <span className={styles.optionSlug}>{spoken}</span>
                ) : null}
                <span className={styles.optionKey}>
                  <Kbd>{text}</Kbd>
                </span>
              </button>
            );
          })}
        </ScrollArea>
      ) : null}
      <div className={styles.actions}>
        <span className={styles.preview}>{settled.trim() ? <Keys keys={settled} /> : null}</span>
        <Button disabled={!keys.trim()} type="submit" variant="solid">
          {m.editor_apply()}
        </Button>
      </div>
    </form>
  );
}

function NoteForm({
  editor,
  notes,
  onDone,
}: {
  editor: Editor;
  notes: { slug: string; title: string }[];
  onDone: () => void;
}) {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const shown = notes.filter((note) => `${note.title} ${note.slug}`.toLowerCase().includes(words));
  return (
    <div className={styles.form}>
      <input
        aria-label={m.editor_note_find()}
        autoComplete="off"
        autoFocus
        className={styles.field}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={m.editor_note_find()}
        spellCheck={false}
        value={query}
      />
      {shown.length === 0 ? (
        <p className={styles.empty}>{m.editor_note_empty()}</p>
      ) : (
        <ScrollArea className={styles.list}>
          {shown.map((note) => (
            <button
              className={styles.option}
              key={note.slug}
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .insertContent({ attrs: { slug: note.slug }, type: 'noteLink' })
                  .run();
                onDone();
              }}
              type="button"
            >
              {note.title || note.slug}
              <span className={styles.optionSlug}>{note.slug}</span>
            </button>
          ))}
        </ScrollArea>
      )}
    </div>
  );
}

export function InsertPrompt({
  anchor,
  editor,
  kind,
  notes,
  onClose,
}: {
  anchor: RefObject<HTMLElement | null>;
  editor: Editor;
  kind: null | PromptKind;
  notes: { slug: string; title: string }[];
  onClose: () => void;
}) {
  return (
    <Popover.Root
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
      open={kind !== null}
    >
      <Popover.Portal>
        <Popover.Positioner
          align="end"
          anchor={anchor}
          className={css({ zIndex: 'popup' })}
          side="top"
          sideOffset={8}
        >
          <Popover.Popup className={styles.popup}>
            {kind === 'keys' ? <KeysForm editor={editor} onDone={onClose} /> : null}
            {kind === 'note' ? <NoteForm editor={editor} notes={notes} onDone={onClose} /> : null}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
