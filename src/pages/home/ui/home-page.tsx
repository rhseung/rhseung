import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';

export function HomePage() {
  return <h1 className={css({ textStyle: 'headline.h2' })}>{m.site_name()}</h1>;
}
