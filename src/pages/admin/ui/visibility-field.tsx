import { visibility } from '../model/state';
import { TintedIcon } from './icon/icon-glyph';
import { metaItem } from './meta-item';

export function VisibilityField({
  onChange,
  wip,
}: {
  onChange: (wip: boolean) => void;
  wip: boolean;
}) {
  const { hue, icon, label } = visibility[wip ? 'draft' : 'public'];
  return (
    <button
      aria-pressed={!wip}
      className={metaItem({ as: 'control' })}
      onClick={() => onChange(!wip)}
      type="button"
    >
      <TintedIcon hue={hue} icon={icon} />
      {label()}
    </button>
  );
}
