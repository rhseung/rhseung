import { css, cx } from 'styled-system/css';
import { orgInitial } from '@/shared/lib/org';

const styles = {
  avatar: css({
    alignItems: 'center',
    bg: 'bg.neutral.soft',
    borderRadius: 'full',
    boxShadow: 'ring',
    color: 'text.neutral',
    cornerShape: 'round',
    display: 'inline-grid',
    flex: 'none',
    height: 'avatar',
    justifyItems: 'center',
    overflow: 'hidden',
    textStyle: 'career.initial',
    width: 'avatar',
  }),
  image: css({ height: 'full', objectFit: 'contain', width: 'full' }),
  paper: css({ bg: 'bg.paper' }),
};

export function OrgAvatar({ logo, name }: { logo: string | null; name: string }) {
  return (
    <span aria-hidden className={logo ? cx(styles.avatar, styles.paper) : styles.avatar}>
      {logo ? <img alt="" className={styles.image} src={logo} /> : orgInitial(name)}
    </span>
  );
}
