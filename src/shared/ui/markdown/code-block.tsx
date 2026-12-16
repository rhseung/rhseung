import { Children, useEffect, useState } from 'react';
import { css, cx } from 'styled-system/css';
import CheckIcon from '~icons/keyline-icons/check';
import CopyIcon from '~icons/keyline-icons/copy';
import { m } from '@/shared/i18n';
import type { CodeBlockProps } from './elements';

const foldAfter = 16;
const foldKeep = 11;

const styles = {
  caption: css({
    color: 'text.neutral.strong',
    overflow: 'hidden',
    paddingBlockStart: 'block.y',
    paddingInlineEnd: 'block.caption',
    paddingInlineStart: 'md',
    textOverflow: 'ellipsis',
    textStyle: 'block.caption',
    whiteSpace: 'nowrap',
  }),
  code: css({ display: 'block', minWidth: 'full', width: 'max' }),
  copied: css({
    alignItems: 'center',
    display: 'inline-flex',
    fontFamily: 'sans',
    gap: 'control.gap',
  }),
  copy: css({
    _active: { transform: 'scale(0.96)' },
    _hover: { bg: 'text.neutral.strong/9', color: 'text.neutral.strong' },
    '[data-code]:hover &': {
      '&:not([data-copied], [data-bare]) > svg': { marginInlineEnd: 'control.gap' },
      '&:not([data-copied]) > svg': { opacity: 'visible', transform: 'none' },
    },
    '@media (hover: none)': {
      '&:not([data-copied], [data-bare]) > svg': { marginInlineEnd: 'control.gap' },
      '&:not([data-copied]) > svg': { opacity: 'visible', transform: 'none' },
    },
    '&:focus-visible:not([data-bare]) > svg': { marginInlineEnd: 'control.gap' },
    '&:focus-visible > svg': { opacity: 'visible', transform: 'none' },
    '&[data-bare] > svg': { marginInlineEnd: 'none' },
    '&[data-copied]': { bg: 'bg.neutral.solid', color: 'text.on.neutral.solid' },
    '&[data-copied] > svg': { display: 'none' },
    '& > svg': {
      flex: 'none',
      height: 'icon.tiny',
      marginInlineEnd: '-block.icon',
      opacity: 'hidden',
      transform: 'scale(0.7)',
      transitionDuration: 'normal',
      transitionProperty: 'margin, opacity, transform',
      transitionTimingFunction: 'spring',
      width: 'icon.tiny',
    },
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    color: 'text.neutral',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    height: 'control.tiny',
    insetBlockStart: 'block.copy',
    insetInlineEnd: 'sm',
    paddingInline: 'sm',
    position: 'absolute',
    textStyle: 'block.copy',
    transitionDuration: 'fast',
    transitionProperty: 'background, color',
    transitionTimingFunction: 'out',
    zIndex: 'raised',
  }),
  dir: css({ color: 'text.neutral' }),
  frame: css({
    '&:is([data-kind=shell], [data-kind=diff]) [data-line]': {
      paddingInlineStart: 'block.gutter',
    },
    '& [data-line]': {
      display: 'block',
      minHeight: 'block.step',
      paddingInline: 'md',
      position: 'relative',
      whiteSpace: 'pre',
    },
    '& [data-line]::before': { insetInlineStart: 'md', position: 'absolute' },
    '& [data-line=add]': { bg: 'bg.green.soft' },
    '& [data-line=add]::before': { color: 'text.on.green.soft', content: '"+"' },
    '& [data-line=command]::before': { color: 'text.neutral', content: '"$"' },
    '& [data-line=del]': { bg: 'bg.red.soft' },
    '& [data-line=del]::before': { color: 'text.on.red.soft', content: '"-"' },
    '& [data-token=comment], & [data-token=punctuation]': { color: 'text.neutral' },
    '& [data-token=function]': { color: 'text.code.function' },
    '& [data-token=keyword]': { color: 'text.code.keyword' },
    '& [data-token=number]': { color: 'text.code.number' },
    '& [data-token=string]': { color: 'text.code.string' },
    '& [data-token=type]': { color: 'text.code.type' },
    bg: 'bg.neutral.soft',
    borderRadius: 'container',
    color: 'text.neutral.strong',
    minWidth: 'zero',
    overflow: 'hidden',
    position: 'relative',
    wordBreak: 'normal',
  }),
  more: css({
    _active: { transform: 'scale(0.96)' },
    alignItems: 'center',
    bg: 'bg.neutral.solid',
    borderRadius: 'full',
    color: 'text.on.neutral.solid',
    cornerShape: 'round',
    cursor: 'pointer',
    display: 'inline-flex',
    height: 'control',
    insetBlockEnd: 'stack',
    insetInline: 'none',
    marginInline: 'auto',
    paddingInline: 'control.inline',
    position: 'absolute',
    textStyle: 'control.base',
    width: 'fit',
  }),
  pre: css({
    '&::-webkit-scrollbar': { display: 'none' },
    maskImage: '[linear-gradient(to left, transparent, #000 16px)]',
    overflowX: 'auto',
    paddingBlock: 'block.y',
    scrollbarWidth: 'none',
    tabSize: '2',
    textStyle: 'block.code',
  }),
  preAfterCaption: css({ paddingBlockStart: 'control.gap' }),
  preFolded: css({
    maskComposite: 'intersect',
    maskImage:
      '[linear-gradient(to left, transparent, #000 16px), linear-gradient(to top, transparent 16px, #000 120px)]',
    maxHeight: 'block.fold',
    overflowY: 'hidden',
  }),
};

export function CodeBlock({ children, code, file, kind, lang }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const lineCount = Children.count(children);
  const folded = !open && lineCount > foldAfter;

  useEffect(() => {
    if (!copied) {
      return undefined;
    }
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const slash = file.lastIndexOf('/');
  return (
    <figure className={styles.frame} data-code="" data-kind={kind || undefined}>
      {file ? (
        <figcaption className={styles.caption}>
          {slash >= 0 ? <span className={styles.dir}>{file.slice(0, slash + 1)}</span> : null}
          {file.slice(slash + 1)}
        </figcaption>
      ) : null}
      <button
        aria-label={lang ? m.md_copy_code({ lang }) : m.md_copy()}
        className={styles.copy}
        data-bare={lang ? undefined : ''}
        data-copied={copied ? '' : undefined}
        onClick={() => {
          void navigator.clipboard?.writeText(code).then(() => setCopied(true));
        }}
        type="button"
      >
        <CopyIcon aria-hidden />
        {copied ? (
          <span className={styles.copied}>
            <CheckIcon aria-hidden />
            {m.md_copied()}
          </span>
        ) : (
          lang
        )}
      </button>
      <pre
        className={cx(styles.pre, file && styles.preAfterCaption, folded && styles.preFolded)}
        tabIndex={0}
      >
        <code className={styles.code}>{children}</code>
      </pre>
      {folded ? (
        <button className={styles.more} onClick={() => setOpen(true)} type="button">
          {m.md_more_lines({ count: lineCount - foldKeep })}
        </button>
      ) : null}
    </figure>
  );
}
