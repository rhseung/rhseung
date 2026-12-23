import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useState } from 'react';
import { css } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { option } from '@/shared/ui/panel';
import { ScrollArea } from '@/shared/ui/scroll-area';
import type { TaxonomyDraft } from '../../model/taxonomy/draft';
import type { TaxonomyKindDefinition } from '../../model/taxonomy/kinds';
import { IconGlyph } from '../icon/icon-glyph';

const styles = {
  choice: css({
    '&[data-checked]': { bg: 'bg.neutral.soft' },
    minHeight: 'field',
    smDown: { minHeight: 'control.touch' },
  }),
  head: css({ display: 'flex', flexDirection: 'column', gap: 'xs' }),
  list: css({ marginInline: '-inner' }),
  options: css({ display: 'flex', flexDirection: 'column', gap: 'picker.gap' }),
  text: css({ flex: '1', minWidth: 'zero' }),
};

export function MoveDialog({
  count,
  finalFocus,
  item,
  kind,
  onMove,
  onOpenChange,
  targets,
}: {
  count: number;
  finalFocus: () => HTMLElement | null;
  item: TaxonomyDraft | undefined;
  kind: TaxonomyKindDefinition;
  onMove: (to: string) => void;
  onOpenChange: (open: boolean) => void;
  targets: TaxonomyDraft[];
}) {
  const [to, setTo] = useState('');
  return (
    <Dialog.Root
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(open) => {
        if (!open) {
          setTo('');
        }
      }}
      open={item !== undefined}
    >
      <Dialog.Popup finalFocus={finalFocus} role="alertdialog">
        <div className={styles.head}>
          <Dialog.Title>{m.taxonomy_remove({ label: item?.label.ko ?? '' })}</Dialog.Title>
          <Dialog.Description>{kind.moveHint({ count })}</Dialog.Description>
        </div>
        <ScrollArea className={styles.list}>
          <RadioGroup
            aria-label={kind.moveHint({ count })}
            className={styles.options}
            onValueChange={setTo}
            value={to}
          >
            {targets.map(({ hue, icon, key, label }) => (
              <Radio.Root className={`${option()} ${styles.choice}`} key={key} value={key}>
                <IconGlyph hue={hue} id={icon} />
                <span className={styles.text}>{label.ko}</span>
                {to === key ? <CheckIcon aria-hidden /> : null}
              </Radio.Root>
            ))}
          </RadioGroup>
        </ScrollArea>
        <Dialog.Actions>
          <Dialog.Close render={<Button size="field" variant="soft" />}>
            {m.editor_cancel()}
          </Dialog.Close>
          <Button
            disabled={to === ''}
            onClick={() => onMove(to)}
            size="field"
            tone="danger"
            variant="solid"
          >
            {m.taxonomy_move()}
          </Button>
        </Dialog.Actions>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
