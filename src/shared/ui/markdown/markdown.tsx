import { PreviewCard } from '@base-ui/react/preview-card';
import type { Root } from 'hast';
import type { Components } from 'hast-util-to-jsx-runtime';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { css } from 'styled-system/css';
import ArrowUpRightIcon from '~icons/keyline-icons/arrow-up-right';
import { footnoteNotes, isFootnoteHref } from '@/shared/lib/document';
import { faviconHost, faviconPath } from '@/shared/lib/favicon';
import { Kbd } from '@/shared/ui/kbd';
import { Callout } from './callout';
import { CodeBlock } from './code-block';
import { Details } from './details';
import { headings } from './heading';
import { Keys } from './keys';
import { Wikilink } from './wikilink';

export const prose = css({
  '& :is(.contains-task-list, ul[data-type=taskList])': {
    listStyleType: 'none',
    paddingInlineStart: 'none',
  },
  '& :is(.task-list-item, li[data-checked]) input': {
    _checked: { bg: 'bg.neutral.solid', boxShadow: 'none' },
    alignItems: 'center',
    appearance: 'none',
    bg: 'bg.base',
    borderRadius: 'xs',
    boxShadow: 'control.outline',
    display: 'grid',
    flex: 'none',
    height: 'icon',
    justifyContent: 'center',
    marginBlockStart: 'control.gap',
    width: 'icon',
  },
  '& :is(.task-list-item, li[data-checked]) input:checked::after': {
    bg: 'text.on.neutral.solid',
    content: '""',
    height: 'icon.tiny',
    maskImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12L9.67 17L19 7'/%3E%3C/svg%3E\")",
    maskSize: 'contain',
    width: 'icon.tiny',
  },
  '& :is(.task-list-item:has(input:checked) > p, li[data-checked=true] > div > p)': {
    color: 'text.neutral',
    textDecorationLine: 'line-through',
  },
  '& :is([data-table], .tableWrapper)': {
    '& :is(td, th)[align=center]': { textAlign: 'center' },
    '& :is(td, th)[align=right]': { textAlign: 'end' },
    '& :is(td, th) > p': { margin: 'none' },
    '& table': {
      borderCollapse: 'separate',
      borderSpacing: 'none',
      textAlign: 'start',
      width: 'full',
    },
    '& td': { color: 'text.neutral.strong', paddingBlock: 'block.cell', paddingInline: 'md' },
    '& td > code': { whiteSpace: 'nowrap' },
    '& th': {
      bg: 'bg.block',
      color: 'text.neutral',
      fontWeight: 'medium',
      height: 'block.tableHead',
      paddingInline: 'md',
      textAlign: 'start',
      whiteSpace: 'nowrap',
    },
    '& tr:not(:last-child) > td, & th': {
      borderBlockEndColor: 'border.neutral',
      borderBlockEndWidth: 'hairline',
    },
    '& tr > :not(:last-child)': {
      borderInlineEndColor: 'border.neutral',
      borderInlineEndWidth: 'hairline',
    },
    borderColor: 'border.neutral',
    borderRadius: 'lg',
    borderWidth: 'hairline',
    overflowX: 'auto',
    textStyle: 'block.dense',
  },
  '& :is([role=note], [role=alert]) :not(pre) > code': { bg: 'bg.base/60' },
  '& :is(h1, h2, h3, h4, h5, h6)': {
    clear: 'both',
    color: 'text.neutral.strong',
    scrollMarginTop: 'lg',
  },
  '& :is(h1, h2, h3, h4, h5, h6) :not(pre) > code': {
    bg: 'transparent',
    padding: 'none',
    textStyle: 'prose.headingCode',
  },
  '& :is(h1, h2, h3, h4, h5, h6) a:not([class], [data-footnote-ref])': { fontWeight: 'inherit' },
  '& :is(h5, h6)': { textStyle: 'prose.h5' },
  '& :is(li + li, li > * + *, blockquote > * + *)': { marginBlockStart: 'sm' },
  '& :is(ol, ul)': { paddingInlineStart: 'lg' },
  '& :is(strong, b) > code': { fontWeight: 'semibold' },
  '& :not(pre) > code': {
    bg: 'text.neutral.strong/5',
    borderRadius: 'code',
    boxDecorationBreak: 'clone',
    boxShadow: 'hairline',
    overflowWrap: 'anywhere',
    paddingBlockEnd: 'code.bottom',
    paddingBlockStart: 'code.top',
    paddingInline: 'code.inline',
    textStyle: 'prose.code',
  },
  '& .task-list-item > p': {
    alignItems: 'flex-start',
    display: 'flex',
    gap: 'sm',
  },
  '& [data-equation]': {
    '&::-webkit-scrollbar': { display: 'none' },
    overflowX: 'auto',
    paddingBlock: 'xs',
    scrollbarWidth: 'none',
    textAlign: 'center',
  },
  '& [data-footnote-backref]': { marginInlineStart: 'xs', textDecorationLine: 'none' },
  '& [data-footnote-ref]': {
    color: 'text.scheme',
    paddingInline: 'segment.gap',
    textDecorationLine: 'none',
    textStyle: 'caption.c2',
  },
  '& [data-footnotes]': {
    borderBlockStartColor: 'border.neutral',
    borderBlockStartWidth: 'hairline',
    color: 'text.neutral',
    paddingBlockStart: 'md',
    textStyle: 'block.note',
  },
  '& [data-footnotes] > h2': { srOnly: true },
  '& [data-footnotes] > ol': { paddingInlineStart: 'row' },
  '& [data-hue=blue]': { color: 'text.blue' },
  '& [data-hue=green]': { color: 'text.green' },
  '& [data-hue=orange]': { color: 'text.orange' },
  '& [data-hue=red]': { color: 'text.red' },
  '& [data-hue=violet]': { color: 'text.violet' },
  '& > :is(h1, h2, h3, h4, h5, h6) + *': { marginBlockStart: 'heading' },
  '& > :is(h1, h2) + :is(h1, h2, h3, h4, h5, h6)': { marginBlockStart: 'prose.nested' },
  '& > :not(h1, h2, h3, h4, h5, h6) + :is(h1, h2)': { marginBlockStart: 'prose.chapter' },
  '& > :not(h1, h2, h3, h4, h5, h6) + :is(h4, h5, h6)': {
    marginBlockStart: 'prose.subsection',
  },
  '& > :not(h1, h2, h3, h4, h5, h6) + :not(h1, h2, h3, h4, h5, h6)': { marginBlockStart: 'row' },
  '& > :not(h1, h2, h3, h4, h5, h6) + h3': { marginBlockStart: 'prose.section' },
  '& > hr': { bg: 'border.neutral', borderWidth: 'none', height: 'hairline' },
  '& a:not([class], [data-footnote-ref])': {
    _hover: { textDecorationColor: 'currentColor' },
    fontWeight: 'medium',
    textDecorationColor: 'text.neutral.strong/40',
    textDecorationLine: 'underline',
    textDecorationThickness: '1.5px',
    textUnderlineOffset: '0.14em',
  },
  '& blockquote': {
    borderInlineStartColor: 'border.neutral',
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: 'quote',
    color: 'text.neutral',
    paddingInlineStart: 'md',
  },
  '& figcaption': { color: 'text.neutral', textStyle: 'block.dense' },
  '& figure:not([data-code], [data-align])': {
    '& img': { marginInline: 'auto' },
    textAlign: 'center',
  },
  '& figure:not([data-code])': { display: 'flex', flexDirection: 'column', gap: 'sm' },
  '& figure[data-align=left]': {
    float: 'left',
    marginBlockEnd: 'xl',
    marginInlineEnd: 'lg',
    maxWidth: '1/2',
    smDown: { float: 'none', marginBlockEnd: 'none', marginInlineEnd: 'none', maxWidth: 'full' },
  },
  '& figure[data-align=right]': {
    float: 'right',
    marginBlockEnd: 'xl',
    marginInlineStart: 'lg',
    maxWidth: '1/2',
    smDown: { float: 'none', marginBlockEnd: 'none', marginInlineStart: 'none', maxWidth: 'full' },
  },
  '& figure[data-align=wide] img': { width: 'full' },
  '& h1': { textStyle: 'prose.h1' },
  '& h2': { textStyle: 'prose.h2' },
  '& h3': { textStyle: 'prose.h3' },
  '& h4': { textStyle: 'prose.h4' },
  '& img:not([data-favicon])': {
    borderRadius: 'lg',
    display: 'block',
    height: 'auto',
    maxWidth: 'full',
  },
  '& mark': { bg: 'bg.orange.soft', borderRadius: 'xs', color: 'text.on.orange.soft' },
  '& mark[data-hue=blue]': { bg: 'bg.blue.soft', color: 'text.on.blue.soft' },
  '& mark[data-hue=green]': { bg: 'bg.green.soft', color: 'text.on.green.soft' },
  '& mark[data-hue=red]': { bg: 'bg.red.soft', color: 'text.on.red.soft' },
  '& mark[data-hue=violet]': { bg: 'bg.violet.soft', color: 'text.on.violet.soft' },
  '& ol': { listStyleType: 'decimal' },
  '& ol > li::marker': { color: 'text.neutral.subtle' },
  '& strong': { fontWeight: 'bold' },
  '& ul': { listStyleType: 'disc' },
  '& ul[data-type=taskList] > li[data-checked]': {
    alignItems: 'flex-start',
    display: 'flex',
    gap: 'sm',
  },
  '& ul[data-type=taskList] > li[data-checked] > div': {
    flex: '1',
    marginBlockStart: 'none',
    minWidth: 'zero',
  },
  '& ul[data-type=taskList] > li[data-checked] > label': {
    alignItems: 'flex-start',
    display: 'flex',
    gap: 'sm',
  },
  '& ul > li::marker': { color: 'border.neutral.strong' },
  '& ul ul': { listStyleType: 'circle' },
  color: 'text.neutral.strong',
  minWidth: 'zero',
  textStyle: 'prose.body',
});

export const favicon = css({
  borderRadius: 'full',
  cornerShape: 'round',
  display: 'inline-block',
  height: '[1em]',
  marginInlineEnd: 'xs',
  pointerEvents: 'none',
  verticalAlign: '[-0.15em]',
  width: '[1em]',
});

export const externalArrow = css({
  color: 'text.neutral.subtle',
  display: 'inline-block',
  height: '[0.8em]',
  marginInlineStart: 'anchor.gap',
  pointerEvents: 'none',
  verticalAlign: '[-0.05em]',
  width: '[0.8em]',
});

const together = css({ whiteSpace: 'nowrap' });

const notePopup = css({
  _ending: { opacity: 'hidden', transform: 'scale(.97)' },
  _starting: { opacity: 'hidden', transform: 'scale(.97)' },
  bg: 'bg.surface',
  borderRadius: 'lg',
  boxShadow: 'popup',
  color: 'text.neutral.strong',
  maxWidth: 'picker.wide',
  outline: 'none',
  paddingBlock: 'stack',
  paddingInline: 'md',
  transformOrigin: 'var(--transform-origin)',
  transitionDuration: 'fast',
  transitionProperty: 'opacity, transform',
  transitionTimingFunction: 'out',
});

const noteBody = css({
  '& > * + *': { marginBlockStart: 'sm' },
  textStyle: 'block.note',
});

const FootnoteNotes = createContext<ReadonlyMap<string, Root>>(new Map());

interface FootnotePreviewProps {
  note: Root | undefined;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactElement;
}

export function FootnotePreview({ note, onOpenChange, trigger }: FootnotePreviewProps) {
  return (
    <PreviewCard.Root onOpenChange={onOpenChange}>
      <PreviewCard.Trigger delay={150} render={trigger} />
      {note ? (
        <PreviewCard.Portal>
          <PreviewCard.Positioner className={css({ zIndex: 'popup' })} sideOffset={6}>
            <PreviewCard.Popup className={`${prose} ${notePopup}`}>
              <div className={noteBody}>
                {toJsxRuntime(note, { components, Fragment, jsx, jsxs })}
              </div>
            </PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      ) : null}
    </PreviewCard.Root>
  );
}

function FootnoteLink({ children, href, ...props }: ComponentProps<'a'>) {
  const note = useContext(FootnoteNotes).get(href ?? '');
  const link = (
    <a href={href} {...props}>
      {children}
    </a>
  );
  return note ? <FootnotePreview note={note} trigger={link} /> : link;
}

function ProseLink({ children, href, ...props }: ComponentProps<'a'>) {
  if (isFootnoteHref(href)) {
    return (
      <FootnoteLink href={href} {...props}>
        {children}
      </FootnoteLink>
    );
  }
  const host = faviconHost(href);
  if (!host) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} rel="noreferrer" target="_blank" {...props}>
      <ExternalLinkContent host={host} key={host}>
        {children}
      </ExternalLinkContent>
    </a>
  );
}

function useFaviconMissing() {
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const image = ref.current;
    if (image?.complete && image.naturalWidth === 0) {
      setMissing(true);
    }
  }, []);
  return { missing, onError: () => setMissing(true), ref };
}

function ExternalLinkContent({ children, host }: { children: ReactNode; host: string }) {
  const { missing, onError, ref } = useFaviconMissing();
  const text = typeof children === 'string' ? children : undefined;
  if (missing) {
    const arrow = <ArrowUpRightIcon aria-hidden className={externalArrow} />;
    if (text === undefined) {
      return (
        <>
          {children}
          {arrow}
        </>
      );
    }
    const [, head = '', last = ''] = /^(.*?)(\S*)$/s.exec(text) ?? [];
    return (
      <>
        {head}
        <span className={together}>
          {last}
          {arrow}
        </span>
      </>
    );
  }
  const icon = (
    <img
      alt=""
      aria-hidden
      className={favicon}
      data-favicon=""
      onError={onError}
      ref={ref}
      src={faviconPath(host)}
    />
  );
  if (text === undefined) {
    return (
      <>
        {icon}
        {children}
      </>
    );
  }
  const [, first = '', rest = ''] = /^(\S*)(.*)$/s.exec(text) ?? [];
  return (
    <>
      <span className={together}>
        {icon}
        {first}
      </span>
      {rest}
    </>
  );
}

function ProseImage(props: ComponentProps<'img'>) {
  return <img alt="" decoding="async" loading="lazy" {...props} />;
}

function ProseKbd({ children }: ComponentProps<'kbd'>) {
  return <Kbd>{children}</Kbd>;
}

const components: Partial<Components> = {
  ...headings,
  a: ProseLink,
  img: ProseImage,
  kbd: ProseKbd,
  'md-callout': Callout,
  'md-code': CodeBlock,
  'md-details': Details,
  'md-keys': Keys,
  'md-wikilink': Wikilink,
};

export function Markdown({ tree }: { tree: Root }) {
  const notes = useMemo(() => footnoteNotes(tree), [tree]);
  return (
    <FootnoteNotes.Provider value={notes}>
      <div className={prose}>{toJsxRuntime(tree, { components, Fragment, jsx, jsxs })}</div>
    </FootnoteNotes.Provider>
  );
}
