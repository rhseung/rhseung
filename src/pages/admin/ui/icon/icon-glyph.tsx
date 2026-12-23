import { css, cx } from 'styled-system/css';
import type { Icon } from '@/shared/config/registries/section';
import type { Hue } from '@/shared/styles/palette';
import { iconOf } from '../../model/icon/registry';

const tinted = css({ '&&&': { color: 'text.scheme' } });

export function TintedIcon({
  className,
  hue,
  icon: Glyph,
}: {
  className?: string;
  hue: Hue | null;
  icon: Icon;
}) {
  return hue ? (
    <Glyph aria-hidden className={cx(tinted, className)} data-scheme={hue} />
  ) : (
    <Glyph aria-hidden className={className} />
  );
}

export function IconGlyph({ hue, id }: { hue: Hue | null; id: string }) {
  return <TintedIcon hue={hue} icon={iconOf(id)} />;
}
