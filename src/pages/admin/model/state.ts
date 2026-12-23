import CircleCheckIcon from '~icons/keyline-icons/circle-check';
import CirclePlayIcon from '~icons/keyline-icons/circle-play';
import EyeIcon from '~icons/keyline-icons/eye';
import EyeOffIcon from '~icons/keyline-icons/eye-off';
import type { Icon } from '@/shared/config/registries/section';
import { m } from '@/shared/i18n';
import type { Hue } from '@/shared/styles/palette';

export interface StateDefinition {
  hue: Hue | null;
  icon: Icon;
  label: () => string;
}

function define<const Id extends string>(states: Record<Id, StateDefinition>) {
  return states;
}

export const visibility = define({
  draft: { hue: 'yellow', icon: EyeOffIcon, label: m.admin_draft },
  public: { hue: 'green', icon: EyeIcon, label: m.editor_public },
});

export const progress = define({
  done: { hue: null, icon: CircleCheckIcon, label: m.admin_progress_done },
  ongoing: { hue: 'blue', icon: CirclePlayIcon, label: m.admin_progress_ongoing },
});
