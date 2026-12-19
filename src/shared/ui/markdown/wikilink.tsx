import { Link } from '@tanstack/react-router';
import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';
import type { WikilinkProps } from './elements';

const link = css({
  _hover: { textDecorationColor: 'text.neutral.strong', textDecorationStyle: 'solid' },
  color: 'text.neutral.strong',
  textDecorationColor: 'border.neutral.strong',
  textDecorationLine: 'underline',
  textDecorationStyle: 'dotted',
  textUnderlineOffset: '3px',
});

const missing = css({
  color: 'text.neutral',
  textDecorationColor: 'border.neutral.strong',
  textDecorationLine: 'underline',
  textDecorationStyle: 'dashed',
  textUnderlineOffset: '3px',
});

export function Wikilink({ children, missing: absent, slug }: WikilinkProps) {
  if (absent) {
    return (
      <span className={missing} title={m.md_missing_note()}>
        [[{children}]]
      </span>
    );
  }
  return (
    <Link className={link} params={{ slug }} to="/notes/$slug">
      [[{children}]]
    </Link>
  );
}
