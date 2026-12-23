import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { css } from 'styled-system/css';
import PlusIcon from '~icons/keyline-icons/plus';
import { m } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/pending';
import type { CreateTarget } from '../../model/create-target';
import { entryLink } from '../../model/entry-link';
import { createAdminEntry, createAdminRecord } from '../../server/functions';

const face = css({
  _disabled: { cursor: 'progress', opacity: 'disabled' },
  '& svg': { height: 'icon', width: 'icon' },
  alignItems: 'center',
  bg: 'bg.scheme.deep',
  borderRadius: 'full',
  color: 'text.on.scheme.deep',
  cornerShape: 'round',
  cursor: 'pointer',
  display: 'inline-flex',
  flex: 'none',
  gap: 'control.gap',
  height: 'control',
  paddingInline: 'control.inline',
  stateLayer: 'solid',
  textStyle: 'control.base',
});

function create(target: CreateTarget) {
  return target.type
    ? createAdminRecord({ data: { type: target.type } })
    : createAdminEntry({ data: { kind: target.kind } });
}

function useCreate(target: CreateTarget) {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const start = () => {
    setCreating(true);
    void create(target)
      .then(async ({ slug }) =>
        navigate(entryLink(target.kind, { slug, ...(target.type ? { type: target.type } : null) })),
      )
      .finally(() => setCreating(false));
  };
  return { creating, start };
}

export function CreateButton({ target }: { target: CreateTarget }) {
  const { creating, start } = useCreate(target);
  return (
    <button className={face} disabled={creating} onClick={start} type="button">
      {creating ? <Spinner /> : <PlusIcon aria-hidden />}
      {m.admin_new()}
    </button>
  );
}

export function AddButton({ label, target }: { label: string; target: CreateTarget }) {
  const { creating, start } = useCreate(target);
  return (
    <Button
      aria-label={m.admin_add_to({ label })}
      onClick={start}
      pending={creating}
      size="tiny"
      variant="soft"
    >
      <PlusIcon aria-hidden />
      {m.admin_add()}
    </Button>
  );
}
