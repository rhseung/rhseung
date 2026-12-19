import { createRootRoute, HeadContent, ScriptOnce, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { getLocale, m } from '@/shared/i18n';
import { themeScript } from '@/shared/lib/theme';
import globalCss from '@/shared/styles/global.css?url';
import numericFontCss from '@/shared/styles/numeric-font.gen.css?url';
import paperMonoCss from '@fontsource-variable/paper-mono/wght.css?url';
import pretendardCss from 'pretendard-gov/dist/web/variable/pretendardvariable-gov-dynamic-subset.css?url';

export const Route = createRootRoute({
  head: () => ({
    links: [
      { href: pretendardCss, rel: 'stylesheet' },
      { href: paperMonoCss, rel: 'stylesheet' },
      { href: globalCss, rel: 'stylesheet' },
      { href: numericFontCss, rel: 'stylesheet' },
      { href: '/icons/favicon.png', rel: 'icon', type: 'image/png' },
      { href: '/icons/apple-touch-icon.png', rel: 'apple-touch-icon' },
    ],
    meta: [
      { charSet: 'utf8' },
      { content: 'width=device-width, initial-scale=1', name: 'viewport' },
      { title: m.site_name() },
      { content: m.site_name(), property: 'og:site_name' },
      { content: m.site_name(), property: 'og:title' },
      { content: 'website', property: 'og:type' },
      { content: 'https://rhseung.me/og.png', property: 'og:image' },
      { content: '1200', property: 'og:image:width' },
      { content: '630', property: 'og:image:height' },
      { content: 'summary_large_image', name: 'twitter:card' },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={getLocale()} suppressHydrationWarning>
      <head>
        <ScriptOnce>{themeScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
