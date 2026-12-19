import type { MouseEvent, Ref } from 'react';

export function merge<T>(own: { current: null | T }, ref: Ref<T> | undefined) {
  return (node: null | T) => {
    own.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };
}

export function focusFrom(event: MouseEvent, target: HTMLElement | null) {
  if (
    target &&
    isElement(event.target) &&
    !event.target.closest('a, button, input, textarea, [role]')
  ) {
    event.preventDefault();
    target.focus();
  }
}

function isElement(node: EventTarget): node is Element {
  return 'nodeType' in node && node.nodeType === 1;
}
