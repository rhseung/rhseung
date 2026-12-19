import type { ChangeEvent } from 'react';
import { useState } from 'react';

export function useDraftField(value: string, commit: (next: string) => void) {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  const [focused, setFocused] = useState(false);
  if (value !== seen) {
    setSeen(value);
    if (!focused) {
      setDraft(value);
    }
  }
  return {
    onBlur: () => {
      setFocused(false);
      setDraft(value);
    },
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDraft(event.target.value);
      commit(event.target.value);
    },
    onFocus: () => setFocused(true),
    value: draft,
  };
}
