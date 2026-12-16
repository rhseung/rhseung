import { css } from 'styled-system/css';
import { m } from '@/shared/i18n';

export function ResumePage() {
  return (
    <h1 className={css({ color: 'text.neutral.strong', textStyle: 'headline.h2' })}>
      {m.resume()}
    </h1>
  );
}
