import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { css, cx } from 'styled-system/css';
import type { CodeToken } from '@/shared/lib/markdown/code';
import { codeTokens } from '@/shared/lib/markdown/code';

const styles = {
  layer: css({
    gridArea: '1 / 1',
    margin: 'none',
    overflowWrap: 'anywhere',
    textStyle: 'block.code',
    whiteSpace: 'pre-wrap',
  }),
  paint: css({
    '& [data-token=comment], & [data-token=punctuation]': { color: 'text.neutral' },
    '& [data-token=function]': { color: 'text.code.function' },
    '& [data-token=keyword]': { color: 'text.code.keyword' },
    '& [data-token=number]': { color: 'text.code.number' },
    '& [data-token=string]': { color: 'text.code.string' },
    '& [data-token=type]': { color: 'text.code.type' },
    color: 'text.neutral.strong',
    pointerEvents: 'none',
    userSelect: 'none',
  }),
  root: css({ display: 'grid' }),
  text: css({
    _placeholder: { WebkitTextFillColor: 'text.placeholder' },
    _selection: { color: 'transparent', WebkitTextFillColor: 'transparent' },
    bg: 'transparent',
    caretColor: 'text.neutral.strong',
    display: 'block',
    fieldSizing: 'content',
    outline: 'none',
    resize: 'none',
    WebkitTextFillColor: 'transparent',
    width: 'full',
  }),
};

export type CodeFieldProps = Omit<ComponentProps<'textarea'>, 'className' | 'value'> & {
  className: string;
  language: string;
  value: string;
};

export function CodeField({ className, language, value, ...props }: CodeFieldProps) {
  const [lines, setLines] = useState<CodeToken[][]>();
  useEffect(() => {
    let live = true;
    void codeTokens(value, language).then((next) => {
      if (live) {
        setLines(next);
      }
    });
    return () => {
      live = false;
    };
  }, [language, value]);
  const painted =
    lines?.map((tokens) => tokens.map((token) => token.text).join('')).join('\n') === value
      ? lines
      : [[{ role: undefined, text: value }]];
  return (
    <div className={styles.root}>
      <div aria-hidden className={cx(styles.layer, styles.paint, className)}>
        {painted.map((tokens, line) => (
          <span key={line}>
            {line > 0 ? '\n' : null}
            {tokens.map(({ role, text }, index) => (
              <span data-token={role} key={index}>
                {text}
              </span>
            ))}
          </span>
        ))}{' '}
      </div>
      <textarea {...props} className={cx(styles.layer, styles.text, className)} value={value} />
    </div>
  );
}
