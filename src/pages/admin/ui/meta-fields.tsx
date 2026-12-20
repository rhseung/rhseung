import type { ComponentType, ReactNode, SVGProps } from 'react';
import { useState } from 'react';
import { css, cva, cx } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import CalendarIcon from '~icons/keyline-icons/calendar';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import EyeIcon from '~icons/keyline-icons/eye';
import EyeOffIcon from '~icons/keyline-icons/eye-off';
import FolderIcon from '~icons/keyline-icons/folder';
import LinkIcon from '~icons/keyline-icons/link';
import PenIcon from '~icons/keyline-icons/pen';
import PinIcon from '~icons/keyline-icons/pin';
import TagIcon from '~icons/keyline-icons/tag';
import type { YearMonth } from '@/shared/db';
import { m } from '@/shared/i18n';
import { isOngoing } from '@/shared/lib/period';
import { Temporal } from '@/shared/lib/temporal';
import type { Hue } from '@/shared/styles/palette';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Switch } from '@/shared/ui/form';
import { Menu } from '@/shared/ui/menu';
import { Tooltip } from '@/shared/ui/tooltip';
import type { AdminEntry, DocumentEntry, EditorContext, ProjectEntry } from '../model/entry';
import { adminKinds } from '../model/kinds';
import { MonthPicker, pickerFoot, PickerTrigger, TagPicker } from './pickers';
import { TaxonomyDialog } from './taxonomy-dialog';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const styles = {
  dot: css({
    bg: 'bg.scheme.solid',
    borderRadius: 'full',
    cornerShape: 'round',
    display: 'inline-block',
    flex: 'none',
    height: 'dot',
    width: 'dot',
  }),
  end: css({
    alignItems: 'center',
    columnGap: 'detail.card',
    display: 'inline-flex',
    marginInlineStart: 'auto',
    smDown: { marginInlineStart: 'none' },
  }),
  group: css({
    '&[data-invalid]': { color: 'text.on.danger.soft' },
    '& > svg + button': { marginInlineStart: '-sm' },
    alignItems: 'center',
    display: 'inline-flex',
    gap: 'control.gap',
    paddingInlineStart: 'sm',
  }),
  groupIcon: css({ flex: 'none', height: 'icon.tiny', width: 'icon.tiny' }),
  input: css({
    _placeholder: { color: 'text.placeholder' },
    bg: 'transparent',
    color: 'inherit',
    fieldSizing: 'content',
    font: 'inherit',
    minWidth: '[2ch]',
    outline: 'none',
  }),
  muted: css({ color: 'text.neutral.subtle' }),
  prefix: css({ color: 'text.neutral.subtle', userSelect: 'none' }),
  remove: css({ _hover: { color: 'text.danger' }, marginInlineStart: 'auto' }),
  row: css({
    color: 'text.neutral',
    columnGap: 'xs',
    display: 'flex',
    flexWrap: 'wrap',
    marginInline: '-sm',
    rowGap: 'xs',
    textStyle: 'detail.meta',
  }),
  slug: css({ alignItems: 'center', display: 'inline-flex' }),
  strong: css({ color: 'text.scheme' }),
};

export const metaItem = cva({
  base: {
    '&[data-popup-open]': { bg: 'bg.neutral.soft' },
    '& > svg': { flex: 'none', height: 'icon.tiny', width: 'icon.tiny' },
    alignItems: 'center',
    borderRadius: 'field.tiny',
    color: 'inherit',
    display: 'inline-flex',
    focusRing: 'visible',
    gap: 'control.gap',
    height: 'field.tiny',
    outline: 'none',
    paddingInline: 'sm',
    stateLayer: 'base',
  },
  variants: {
    as: {
      control: { cursor: 'pointer' },
      field: { '&:has(input:focus)': { boxShadow: 'control.outline' }, cursor: 'text' },
    },
    invalid: {
      false: {},
      true: {
        _focusWithin: { bg: 'bg.danger.soft' },
        bg: 'bg.danger.soft',
        color: 'text.on.danger.soft',
      },
    },
    tight: { false: {}, true: { paddingInlineStart: 'none' } },
  },
});

export function Remove({ onRemove, title }: { onRemove: () => Promise<void>; title: string }) {
  const [pending, setPending] = useState(false);
  return (
    <Dialog.Root>
      <Dialog.Trigger className={cx(metaItem({ as: 'control' }), styles.remove)}>
        <BinIcon aria-hidden />
        {m.editor_remove()}
      </Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title>
          {m.editor_remove_title({ title: title || m.editor_title_empty() })}
        </Dialog.Title>
        <Dialog.Description>{m.editor_remove_body()}</Dialog.Description>
        <Dialog.Actions>
          <Dialog.Close render={<Button variant="soft" />}>{m.editor_cancel()}</Dialog.Close>
          <Button
            onClick={() => {
              setPending(true);
              void onRemove().finally(() => setPending(false));
            }}
            pending={pending}
            tone="danger"
            variant="solid"
          >
            {m.editor_remove()}
          </Button>
        </Dialog.Actions>
      </Dialog.Popup>
    </Dialog.Root>
  );
}

export function Toggle({
  icon,
  off,
  offIcon,
  on,
  onChange,
  value,
}: {
  icon: Icon;
  off: string;
  offIcon?: Icon;
  on: string;
  onChange: (value: boolean) => void;
  value: boolean;
}) {
  const Glyph = value ? icon : (offIcon ?? icon);
  return (
    <button
      aria-pressed={value}
      className={metaItem({ as: 'control' })}
      onClick={() => onChange(!value)}
      type="button"
    >
      <Glyph aria-hidden />
      <span className={value ? undefined : styles.muted}>{value ? on : off}</span>
    </button>
  );
}

function dotted(value: { toString: () => string }) {
  return value.toString().replaceAll('-', '.');
}

function Category({
  categories,
  onChange,
  taxonomy,
  value,
}: {
  categories: EditorContext['categories'];
  onChange: (value: string) => void;
  taxonomy: EditorContext['taxonomy']['categories'];
  value: string;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Menu.Root>
        <Menu.Trigger className={metaItem({ as: 'control' })}>
          <FolderIcon aria-hidden />
          {categories.find((category) => category.slug === value)?.label ?? value}
          <ChevronDownIcon aria-hidden />
        </Menu.Trigger>
        <Menu.Popup>
          {categories.map((category) => (
            <Menu.Item key={category.slug} onClick={() => onChange(category.slug)}>
              {category.label}
            </Menu.Item>
          ))}
          <Menu.Separator />
          <Menu.Item onClick={() => setEditing(true)}>
            <PenIcon aria-hidden />
            {m.editor_taxonomy_categories()}
          </Menu.Item>
        </Menu.Popup>
      </Menu.Root>
      <TaxonomyDialog items={taxonomy} kind="categories" onOpenChange={setEditing} open={editing} />
    </>
  );
}

function toMonth(value: null | YearMonth) {
  return value
    ? Temporal.PlainYearMonth.from({ month: value.month ?? 1, year: value.year })
    : undefined;
}

function fromMonth(value: Temporal.PlainYearMonth): YearMonth {
  return { month: value.month, year: value.year };
}

export function PeriodField({
  end,
  hue,
  onChange,
  ongoing,
  start,
}: {
  end: null | YearMonth;
  hue: Hue | undefined;
  onChange: (patch: { end: null | YearMonth; ongoing: boolean } | { start: YearMonth }) => void;
  ongoing?: boolean;
  start: YearMonth;
}) {
  const from = toMonth(start);
  const to = toMonth(end);
  const switchable = ongoing !== undefined;
  const live = switchable ? ongoing : isOngoing(end);
  const ongoingLabel = (
    <span className={styles.strong}>
      <span aria-hidden className={styles.dot} />{' '}
      {to && !switchable ? `${dotted(to)} ${m.period_planned()}` : m.editor_ongoing()}
    </span>
  );
  return (
    <span className={styles.group}>
      <CalendarIcon aria-hidden className={styles.groupIcon} />
      <MonthPicker
        hue={hue}
        onChange={(next) => onChange({ start: fromMonth(next) })}
        trigger={
          <PickerTrigger className={metaItem({ as: 'control' })}>
            <span className={from ? undefined : styles.muted}>
              {from ? dotted(from) : m.editor_started()}
            </span>
          </PickerTrigger>
        }
        value={from}
      />
      <span aria-hidden>-</span>
      <MonthPicker
        extra={(close) =>
          switchable ? (
            <label className={pickerFoot}>
              {m.editor_ongoing()}
              <Switch
                checked={ongoing}
                onCheckedChange={(next) => {
                  onChange({ end: null, ongoing: next });
                  if (next) {
                    close();
                  }
                }}
              />
            </label>
          ) : to ? (
            <button
              className={pickerFoot}
              onClick={() => {
                onChange({ end: null, ongoing: true });
                close();
              }}
              type="button"
            >
              {m.editor_end_clear()}
            </button>
          ) : null
        }
        hue={hue}
        onChange={(next) => {
          const month = fromMonth(next);
          onChange({ end: month, ongoing: !switchable && isOngoing(month) });
        }}
        trigger={
          <PickerTrigger className={metaItem({ as: 'control' })}>
            {live ? (
              ongoingLabel
            ) : (
              <span className={to ? undefined : styles.muted}>
                {to ? dotted(to) : m.editor_ended()}
              </span>
            )}
          </PickerTrigger>
        }
        value={switchable && ongoing ? undefined : to}
      />
    </span>
  );
}

export function MonthField({
  hue,
  onChange,
  value,
}: {
  hue: Hue | undefined;
  onChange: (value: YearMonth) => void;
  value: YearMonth;
}) {
  const month = toMonth(value);
  return (
    <span className={styles.group}>
      <CalendarIcon aria-hidden className={styles.groupIcon} />
      <MonthPicker
        hue={hue}
        onChange={(next) => onChange(fromMonth(next))}
        trigger={
          <PickerTrigger className={metaItem({ as: 'control' })}>
            {month ? dotted(month) : m.editor_started()}
          </PickerTrigger>
        }
        value={month}
      />
    </span>
  );
}

function Period({
  entry,
  hue,
  onChange,
}: {
  entry: ProjectEntry;
  hue: Hue | undefined;
  onChange: (patch: Partial<ProjectEntry>) => void;
}) {
  return (
    <PeriodField
      end={entry.end}
      hue={hue}
      onChange={(patch) =>
        onChange(
          'start' in patch
            ? { start: patch.start }
            : { end: patch.end, progress: patch.ongoing ? 'in-progress' : 'done' },
        )
      }
      ongoing={entry.progress === 'in-progress'}
      start={entry.start}
    />
  );
}

function Tags({
  all,
  hue,
  onChange,
  value,
}: {
  all: string[];
  hue: Hue | undefined;
  onChange: (tags: string[]) => void;
  value: string[];
}) {
  return (
    <TagPicker
      all={all}
      className={metaItem({ as: 'control' })}
      hue={hue}
      onChange={onChange}
      value={value}
    >
      <TagIcon aria-hidden />
      <span className={value.length > 0 ? undefined : styles.muted}>
        {value.length > 0 ? value.join(', ') : m.editor_tags()}
      </span>
    </TagPicker>
  );
}

export function normalizeSlug(value: string) {
  return value
    .toLowerCase()
    .replaceAll(/\s+/g, '-')
    .replaceAll(/[^a-z0-9-]/g, '')
    .replaceAll(/-{2,}/g, '-');
}

export type SlugProblem = 'empty' | 'taken' | undefined;

export function Slug({
  moved,
  onChange,
  original,
  prefix,
  problem,
  value,
}: {
  moved: boolean;
  onChange: (slug: string) => void;
  original: string;
  prefix: string;
  problem: SlugProblem;
  value: string;
}) {
  const invalid = problem !== undefined;
  const hint =
    problem === 'taken'
      ? m.editor_slug_taken()
      : problem === 'empty'
        ? m.editor_slug_empty()
        : moved
          ? m.editor_slug_moved({ from: `${prefix}${original}` })
          : undefined;
  const field = (
    <span className={styles.group} data-invalid={invalid ? '' : undefined}>
      <LinkIcon aria-hidden className={styles.groupIcon} />
      <span className={styles.slug}>
        <span className={styles.prefix}>{prefix}</span>
        <label className={metaItem({ as: 'field', invalid, tight: true })}>
          <input
            aria-invalid={invalid}
            aria-label={m.editor_slug()}
            autoComplete="off"
            className={styles.input}
            onBlur={() => onChange(value.replaceAll(/^-|-$/g, ''))}
            onChange={(event) => onChange(normalizeSlug(event.target.value))}
            spellCheck={false}
            value={value}
          />
        </label>
      </span>
    </span>
  );
  return (
    <Tooltip disabled={hint === undefined} label={hint} tone={invalid ? 'danger' : 'neutral'}>
      {field}
    </Tooltip>
  );
}

export function MetaFields({
  context,
  entry,
  history,
  onChange,
  onRemove,
  original,
  slugProblem,
  title,
}: {
  context: EditorContext;
  entry: AdminEntry;
  history: ReactNode;
  onChange: (patch: Partial<DocumentEntry> | Partial<ProjectEntry>) => void;
  onRemove: () => Promise<void>;
  original: string;
  slugProblem: SlugProblem;
  title: string;
}) {
  const { hue } = adminKinds[entry.kind];
  const publishedAt =
    entry.kind === 'projects' || entry.publishedAt === null
      ? undefined
      : Temporal.Instant.fromEpochMilliseconds(entry.publishedAt)
          .toZonedDateTimeISO('Asia/Seoul')
          .toPlainDate();
  const published = entry.kind !== 'projects' && entry.publishedAt !== null;
  return (
    <div className={styles.row}>
      <Toggle
        icon={EyeIcon}
        off={m.editor_draft()}
        offIcon={EyeOffIcon}
        on={m.editor_public()}
        onChange={(visible) => onChange({ wip: !visible })}
        value={!entry.wip}
      />
      {entry.kind === 'projects' ? (
        <>
          <Category
            categories={context.categories}
            onChange={(category) => onChange({ category })}
            taxonomy={context.taxonomy.categories}
            value={entry.category}
          />
          <Period entry={entry} hue={hue} onChange={onChange} />
          <Toggle
            icon={PinIcon}
            off={m.editor_unpinned()}
            on={m.editor_pinned()}
            onChange={(pinned) => onChange({ pinned })}
            value={entry.pinned}
          />
        </>
      ) : (
        <>
          <span className={styles.group}>
            <CalendarIcon aria-hidden className={styles.groupIcon} />
            <span className={publishedAt ? undefined : styles.muted}>
              {publishedAt ? dotted(publishedAt) : m.editor_unpublished()}
            </span>
          </span>
          <Tags
            all={context.tags}
            hue={hue}
            onChange={(tags) => onChange({ tags })}
            value={entry.tags}
          />
        </>
      )}
      <Slug
        moved={(published || (entry.kind === 'projects' && !entry.wip)) && entry.slug !== original}
        onChange={(slug) => onChange({ slug })}
        original={original}
        prefix={entry.kind === 'projects' ? '/projects#' : `/${entry.kind}/`}
        problem={slugProblem}
        value={entry.slug}
      />
      <span className={styles.end}>
        {history}
        <Remove onRemove={onRemove} title={title} />
      </span>
    </div>
  );
}

export const metaRow = styles.row;
