import { createFileRoute } from '@tanstack/react-router';
import { css } from 'styled-system/css';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className={css({ marginInline: 'auto', maxWidth: 'page', paddingBlock: 'xxl' })}>
      <h1 className={css({ textStyle: 'headline.h3' })}>rhseung</h1>
      <p className={css({ textStyle: 'body.b2' })}>
        <span className={css({ color: 'text.scheme' })}>.</span>
      </p>
    </main>
  );
}
