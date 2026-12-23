import { Link } from '@tanstack/react-router';
import { css, cx } from 'styled-system/css';
import { m } from '@/shared/i18n';
import { OrgAvatar } from '@/shared/ui/org-avatar';
import { entryLink } from '../../model/entry-link';
import type { AdminKindId } from '../../model/kinds';
import type { AdminRow } from '../../model/rows';
import { visibility } from '../../model/state';
import { TintedIcon } from '../icon/icon-glyph';

const styles = {
  avatar: css({ display: 'inline-flex', smDown: { display: 'none' } }),
  date: css({
    alignItems: 'center',
    display: 'inline-flex',
    gap: 'control.gap',
    gridColumn: '-2',
    justifySelf: 'end',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  dot: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    flex: 'none',
    height: 'dot',
    width: 'dot',
  }),
  draft: css({
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    display: 'inline-flex',
    gap: 'xs',
    gridColumn: '-3',
    textStyle: 'meta.c1',
    whiteSpace: 'nowrap',
  }),
  draftText: css({ smDown: { srOnly: true } }),
  note: css({
    color: 'text.neutral',
    marginInlineStart: 'sm',
    smDown: {
      display: 'block',
      marginInlineStart: 'none',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    textStyle: 'list.note',
  }),
  row: css({
    '&:hover [data-title]': {
      textDecorationColor: 'border.neutral.strong',
      textDecorationLine: 'underline',
      textUnderlineOffset: '3px',
    },
    alignItems: 'center',
    color: 'text.neutral',
    columnGap: 'stack',
    display: 'grid',
    focusRing: 'visible',
    gridTemplateColumns: 'minmax(0, 1fr) auto token(sizes.row.date)',
    minHeight: 'row',
    paddingBlock: 'control.gap',
    smDown: {
      gridTemplateColumns: 'minmax(0, 1fr) auto auto',
      minHeight: 'control.touch',
    },
  }),
  text: css({
    color: 'text.neutral.strong',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    textStyle: 'list.row',
    whiteSpace: 'nowrap',
  }),
  title: css({ '&[data-empty]': { color: 'text.placeholder' } }),
  withAvatar: css({
    gridTemplateColumns: 'token(sizes.avatar) minmax(0, 1fr) auto token(sizes.row.date)',
    smDown: { gridTemplateColumns: 'minmax(0, 1fr) auto auto' },
  }),
};

export function ListRow({ kind, row }: { kind: AdminKindId; row: AdminRow }) {
  const title = row.org?.name || row.title;
  const note = row.note === title ? '' : row.note;
  return (
    <Link {...entryLink(kind, row)} className={cx(styles.row, row.org && styles.withAvatar)}>
      {row.org ? (
        <span className={styles.avatar}>
          <OrgAvatar logo={row.org.logo} name={title} />
        </span>
      ) : null}
      <span className={styles.text}>
        <span className={styles.title} data-empty={title ? undefined : ''} data-title="">
          {title || m.editor_title_empty()}
        </span>
        {note ? <span className={styles.note}>{note}</span> : null}
      </span>
      {row.draft ? (
        <span className={styles.draft}>
          <TintedIcon hue={visibility.draft.hue} icon={visibility.draft.icon} />
          <span className={styles.draftText}>{visibility.draft.label()}</span>
        </span>
      ) : null}
      {row.date ? (
        <span className={styles.date}>
          {row.ongoing ? <span aria-hidden className={styles.dot} /> : null}
          {row.date}
        </span>
      ) : null}
    </Link>
  );
}
