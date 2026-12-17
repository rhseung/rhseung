import type { ReactNodeViewProps } from '@tiptap/react';
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import { css, cx } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import { m } from '@/shared/i18n';
import type { CalloutTone } from '@/shared/lib/document';
import { calloutTones } from '@/shared/lib/document';
import { Callout, calloutHeading, calloutIcon, calloutLooks } from '@/shared/ui/markdown';
import { Menu } from '@/shared/ui/menu';

const styles = {
  check: css({ marginInlineStart: 'auto' }),
  marker: css({
    alignItems: 'flex-start',
    alignSelf: 'start',
    bg: 'transparent',
    borderRadius: 'xs',
    color: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    stateLayer: 'base',
  }),
  title: css({
    _placeholder: { color: 'inherit' },
    bg: 'transparent',
    color: 'inherit',
    outline: 'none',
    width: 'full',
  }),
};

function toneOf(value: unknown): CalloutTone {
  return calloutTones.find((tone) => tone === value) ?? 'note';
}

export function CalloutView({ node, updateAttributes }: ReactNodeViewProps) {
  const tone = toneOf(node.attrs['tone']);
  const title: unknown = node.attrs['title'];
  const { icon: Icon, title: fallback } = calloutLooks[tone];
  return (
    <NodeViewWrapper>
      <Callout
        heading={
          <input
            aria-label={m.editor_callout_title()}
            autoComplete="off"
            className={cx(calloutHeading, styles.title)}
            contentEditable={false}
            onChange={(event) => updateAttributes({ title: event.target.value || null })}
            placeholder={fallback()}
            spellCheck={false}
            value={typeof title === 'string' ? title : ''}
          />
        }
        marker={
          <Menu.Root>
            <Menu.Trigger
              aria-label={m.editor_callout_tone()}
              className={styles.marker}
              contentEditable={false}
            >
              <Icon aria-hidden className={calloutIcon} />
            </Menu.Trigger>
            <Menu.Popup>
              {calloutTones.map((each) => {
                const { hue, icon: ToneIcon, title: label } = calloutLooks[each];
                return (
                  <Menu.Item key={each} onClick={() => updateAttributes({ tone: each })}>
                    <ToneIcon aria-hidden data-scheme={hue} />
                    {label()}
                    {each === tone ? <CheckIcon aria-hidden className={styles.check} /> : null}
                  </Menu.Item>
                );
              })}
            </Menu.Popup>
          </Menu.Root>
        }
        tone={tone}
      >
        <NodeViewContent />
      </Callout>
    </NodeViewWrapper>
  );
}
