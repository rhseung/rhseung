import { useState } from 'react';
import { css } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import PenIcon from '~icons/keyline-icons/pen';
import type { ContentLink } from '@/shared/db';
import { m } from '@/shared/i18n';
import { Button, IconButton } from '@/shared/ui/button';
import { AddRow, Fieldset, Select, SortableList, TextField } from '@/shared/ui/form';
import type { TaxonomyItem } from '../model/taxonomy';
import { IconPreview } from './icon-picker';
import { TaxonomyDialog } from './taxonomy-dialog';

const styles = {
  body: css({ display: 'flex', flexDirection: 'column', gap: 'sm' }),
  kind: css({
    '@container (min-width: 420px)': { minWidth: 'link.kind' },
    gridArea: 'kind',
    minWidth: 'zero',
  }),
  remove: css({ gridArea: 'remove' }),
  row: css({
    '@container (min-width: 420px)': {
      gridTemplateAreas: '"kind url remove"',
      gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    },
    alignItems: 'center',
    display: 'grid',
    gap: 'xs',
    gridTemplateAreas: '"kind remove" "url url"',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
  }),
  slot: css({ containerType: 'inline-size', flex: '1', minWidth: 'zero' }),
  url: css({ gridArea: 'url', minWidth: 'zero' }),
};

function validUrl(url: string) {
  return url === '' || /^https?:\/\/\S+$/.test(url) || url.startsWith('/');
}

export function LinksField({
  kinds,
  links,
  onChange,
  taxonomy,
}: {
  kinds: { icon: string; label: string; slug: string }[];
  links: ContentLink[];
  onChange: (links: ContentLink[]) => void;
  taxonomy: TaxonomyItem[];
}) {
  const [editing, setEditing] = useState(false);
  const replace = (index: number, patch: Partial<ContentLink>) =>
    onChange(links.map((link, at) => (at === index ? { ...link, ...patch } : link)));
  const items = kinds.map((kind) => ({
    icon: <IconPreview name={kind.icon} />,
    label: kind.label,
    value: kind.slug,
  }));
  const label = (link: ContentLink) =>
    kinds.find((kind) => kind.slug === link.kind)?.label ?? link.kind;
  return (
    <Fieldset
      action={
        <Button onClick={() => setEditing(true)} size="tiny">
          <PenIcon aria-hidden />
          {m.editor_taxonomy_link_kinds()}
        </Button>
      }
      legend={m.editor_links()}
    >
      <div className={styles.body}>
        <SortableList
          handleLabel={(index) =>
            m.editor_reorder({ label: links[index] ? label(links[index]) : '' })
          }
          itemKey={(_, index) => String(index)}
          items={links}
          onMove={(from, to) => {
            const next = [...links];
            const [moved] = next.splice(from, 1);
            if (moved) {
              next.splice(to, 0, moved);
              onChange(next);
            }
          }}
          renderItem={(link, index) => (
            <div className={styles.slot}>
              <div className={styles.row}>
                <div className={styles.kind}>
                  <Select
                    aria-label={m.editor_link()}
                    items={items}
                    onValueChange={(kind) => replace(index, { kind })}
                    value={link.kind}
                  />
                </div>
                <div className={styles.url}>
                  <TextField
                    aria-invalid={!validUrl(link.url)}
                    aria-label={m.editor_link_url()}
                    autoComplete="off"
                    onChange={(event) => replace(index, { url: event.target.value.trim() })}
                    placeholder="https://"
                    spellCheck={false}
                    type="url"
                    value={link.url}
                  />
                </div>
                <div className={styles.remove}>
                  <IconButton
                    aria-label={m.editor_link_delete()}
                    onClick={() => onChange(links.filter((_, at) => at !== index))}
                  >
                    <BinIcon aria-hidden />
                  </IconButton>
                </div>
              </div>
            </div>
          )}
        />
        <AddRow onClick={() => onChange([...links, { kind: kinds[0]?.slug ?? 'site', url: '' }])}>
          {m.editor_link_add()}
        </AddRow>
      </div>
      <TaxonomyDialog items={taxonomy} kind="linkKinds" onOpenChange={setEditing} open={editing} />
    </Fieldset>
  );
}
