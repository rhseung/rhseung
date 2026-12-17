import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { css } from 'styled-system/css';
import ArrowDownIcon from '~icons/keyline-icons/arrow-down';
import ArrowUpIcon from '~icons/keyline-icons/arrow-up';
import BinIcon from '~icons/keyline-icons/bin';
import PlusIcon from '~icons/keyline-icons/plus';
import { m } from '@/shared/i18n';
import { Button, IconButton } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { ScrollArea } from '@/shared/ui/scroll-area';
import type { TaxonomyItem, TaxonomyKind } from '../model/taxonomy';
import { saveTaxonomy } from '../server/functions';

const styles = {
  actions: css({ alignItems: 'center', display: 'flex', gap: 'xs' }),
  add: css({ marginInlineEnd: 'auto' }),
  error: css({ color: 'text.danger', textStyle: 'body.b3' }),
  field: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'bg.neutral.soft',
    borderRadius: 'sm',
    color: 'text.neutral.strong',
    flex: '1',
    height: 'control.tiny',
    minWidth: 'zero',
    outline: 'none',
    paddingInline: 'sm',
    textStyle: 'body.b3',
  }),
  item: css({
    borderBlockEndColor: 'border.neutral',
    borderBlockEndWidth: 'hairline',
    display: 'flex',
    flexDirection: 'column',
    gap: 'xs',
    paddingBlock: 'sm',
  }),
  list: css({ maxHeight: 'picker.list' }),
  names: css({ display: 'flex', gap: 'xs' }),
  slug: css({ color: 'text.neutral', flex: '1', textStyle: 'meta.c1' }),
  top: css({ alignItems: 'center', display: 'flex', gap: 'xs' }),
};

interface Draft {
  fresh: boolean;
  icon?: string;
  label: { en: string; ko: string };
  slug: string;
  used: boolean;
}

function drafts(items: TaxonomyItem[]): Draft[] {
  return items.map((item) => ({ ...item, fresh: false }));
}

export function TaxonomyDialog({
  items,
  kind,
  onOpenChange,
  open,
}: {
  items: TaxonomyItem[];
  kind: TaxonomyKind;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const router = useRouter();
  const [list, setList] = useState(() => drafts(items));
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const icons = kind === 'linkKinds';
  const update = (index: number, patch: Partial<Draft>) =>
    setList(list.map((each, at) => (at === index ? { ...each, ...patch } : each)));
  const move = (index: number, by: number) => {
    const next = [...list];
    const [moved] = next.splice(index, 1);
    if (moved) {
      next.splice(index + by, 0, moved);
      setList(next);
    }
  };
  const save = () => {
    setPending(true);
    setFailed(false);
    saveTaxonomy({
      data: {
        items: list.map(({ icon, label, slug }) => ({ ...(icon ? { icon } : null), label, slug })),
        kind,
      },
    })
      .then(async () => {
        await router.invalidate();
        onOpenChange(false);
      })
      .catch(() => setFailed(true))
      .finally(() => setPending(false));
  };
  return (
    <Dialog.Root
      onOpenChange={(next) => {
        if (next) {
          setList(drafts(items));
          setFailed(false);
        }
        onOpenChange(next);
      }}
      open={open}
    >
      <Dialog.Popup>
        <Dialog.Title>
          {kind === 'categories' ? m.editor_taxonomy_categories() : m.editor_taxonomy_link_kinds()}
        </Dialog.Title>
        <ScrollArea className={styles.list}>
          {list.map((item, index) => (
            <div className={styles.item} key={index}>
              <div className={styles.top}>
                {item.fresh ? (
                  <input
                    aria-label={m.editor_taxonomy_slug()}
                    autoComplete="off"
                    className={styles.field}
                    onChange={(event) =>
                      update(index, {
                        slug: event.target.value.toLowerCase().replaceAll(/[^a-z0-9-]/g, '-'),
                      })
                    }
                    placeholder={m.editor_taxonomy_slug()}
                    spellCheck={false}
                    value={item.slug}
                  />
                ) : (
                  <span className={styles.slug}>{item.slug}</span>
                )}
                {kind === 'categories' ? (
                  <>
                    <IconButton
                      aria-label={m.editor_move_up()}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      size="tiny"
                    >
                      <ArrowUpIcon aria-hidden />
                    </IconButton>
                    <IconButton
                      aria-label={m.editor_move_down()}
                      disabled={index === list.length - 1}
                      onClick={() => move(index, 1)}
                      size="tiny"
                    >
                      <ArrowDownIcon aria-hidden />
                    </IconButton>
                  </>
                ) : null}
                <IconButton
                  aria-label={item.used ? m.editor_taxonomy_used() : m.editor_remove()}
                  disabled={item.used}
                  onClick={() => setList(list.filter((_, at) => at !== index))}
                  size="tiny"
                  title={item.used ? m.editor_taxonomy_used() : undefined}
                >
                  <BinIcon aria-hidden />
                </IconButton>
              </div>
              <div className={styles.names}>
                <input
                  aria-label={m.editor_korean()}
                  className={styles.field}
                  onChange={(event) =>
                    update(index, { label: { ...item.label, ko: event.target.value } })
                  }
                  placeholder={m.editor_korean()}
                  value={item.label.ko}
                />
                <input
                  aria-label={m.editor_english()}
                  className={styles.field}
                  onChange={(event) =>
                    update(index, { label: { ...item.label, en: event.target.value } })
                  }
                  placeholder={m.editor_english()}
                  value={item.label.en}
                />
              </div>
              {icons ? (
                <input
                  aria-label={m.editor_taxonomy_icon()}
                  autoComplete="off"
                  className={styles.field}
                  onChange={(event) => update(index, { icon: event.target.value.trim() })}
                  placeholder="keyline-icons:arrow-up-right"
                  spellCheck={false}
                  value={item.icon ?? ''}
                />
              ) : null}
            </div>
          ))}
        </ScrollArea>
        {failed ? <p className={styles.error}>{m.editor_taxonomy_failed()}</p> : null}
        <Dialog.Actions>
          <span className={styles.add}>
            <Button
              onClick={() =>
                setList([
                  ...list,
                  { fresh: true, label: { en: '', ko: '' }, slug: '', used: false },
                ])
              }
            >
              <PlusIcon aria-hidden />
              {m.editor_taxonomy_add()}
            </Button>
          </span>
          <Dialog.Close render={<Button variant="soft" />}>{m.editor_cancel()}</Dialog.Close>
          <Button onClick={save} pending={pending} variant="solid">
            {m.editor_taxonomy_save()}
          </Button>
        </Dialog.Actions>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
