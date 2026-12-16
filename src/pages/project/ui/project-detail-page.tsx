import { css } from 'styled-system/css';
import type { Project } from '@/shared/db';
import { getLocale } from '@/shared/i18n';

export function ProjectDetailPage({ project }: { project: Project }) {
  return (
    <h1 className={css({ color: 'text.neutral.strong', textStyle: 'headline.h2' })}>
      {project.text[getLocale()].title}
    </h1>
  );
}
