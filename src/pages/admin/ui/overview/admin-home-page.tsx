import { css } from 'styled-system/css';
import SquarePenIcon from '~icons/keyline-icons/square-pen';
import { m } from '@/shared/i18n';
import type { DeployState } from '../../model/deploy';
import type { AdminOverview } from '../../model/overview';
import { DeployPanel } from '../deploy/deploy-panel';
import { KindCards } from './kind-cards';
import { RecentList } from './recent-list';

const styles = {
  aside: css({ mdDown: { order: '-1' } }),
  columns: css({
    alignItems: 'flex-start',
    display: 'grid',
    gap: 'xl',
    gridTemplateColumns: 'minmax(0, 1fr) token(sizes.deploy)',
    mdDown: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  heading: css({
    alignItems: 'center',
    color: 'text.neutral.strong',
    display: 'flex',
    gap: 'heading',
    textStyle: 'headline.h2',
  }),
  headingIcon: css({ color: 'text.neutral', height: 'icon.heading', width: 'icon.heading' }),
  page: css({ display: 'flex', flexDirection: 'column', gap: 'xl' }),
};

export function AdminHomePage({ overview }: { overview: AdminOverview & { deploy: DeployState } }) {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>
        <SquarePenIcon aria-hidden className={styles.headingIcon} />
        {m.admin_overview()}
      </h1>
      <KindCards counts={overview.counts} />
      <div className={styles.columns}>
        <RecentList rows={overview.recent} />
        <div className={styles.aside}>
          <DeployPanel state={overview.deploy} />
        </div>
      </div>
    </div>
  );
}
