import { defineConfig } from '@pandacss/dev';
import presetBase from '@pandacss/preset-base';
import { pageWidth } from './src/shared/styles/layout';
import { pageTransitionCss, pageTransitionKeyframes } from './src/shared/styles/page-transition';
import type { Hue } from './src/shared/styles/palette';
import {
  activity,
  deepColor,
  hues,
  ink,
  neutral,
  oklch,
  palette,
  white,
} from './src/shared/styles/palette';
import { proseMirrorCss, proseMirrorKeyframes } from './src/shared/styles/prose-mirror';

type Value = Record<string, string> | string;

interface Token {
  value: Value;
}

interface TokenTree {
  [key: string]: Token | TokenTree;
}

function themed(light: string, dark: string): Token {
  return { value: { _dark: dark, base: light } };
}

function translucent(lightness: number, chroma: number, angle: number, alpha: number) {
  return `oklch(${lightness} ${chroma} ${angle} / ${alpha}%)`;
}

function mixWithInk(color: string, percent: number) {
  return `color-mix(in oklab, ${color} ${percent}%, {colors.neutral.9})`;
}

function capitalize(word: string) {
  return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
}

function scale(values: { readonly dark: readonly string[]; readonly light: readonly string[] }) {
  const tree: TokenTree = {};
  for (const [index, light] of values.light.entries()) {
    tree[String(index + 1)] = themed(light, values.dark[index] ?? light);
  }
  return tree;
}

function perHue(make: (hue: Hue) => Token | TokenTree) {
  const tree: TokenTree = {};
  for (const hue of hues) {
    tree[hue] = make(hue);
  }
  return tree;
}

function byScheme(pick: (hue: Hue) => string, neutralValue: string): Token {
  const value: Record<string, string> = { base: neutralValue };
  for (const hue of hues) {
    value[`_scheme${capitalize(hue)}`] = pick(hue);
  }
  return { value };
}

function hueSteps(hue: Hue): TokenTree {
  const { angle, dark, deep, light, solid } = palette[hue];
  const shade = deep?.angle ?? angle;
  return {
    4: themed(oklch(0.965, 0.024, angle), oklch(0.27, 0.06, angle)),
    5: themed(
      translucent(light.lightness, light.chroma, shade, 22),
      translucent(dark.lightness, dark.chroma, angle, 26),
    ),
    7: { value: oklch(solid.lightness, solid.chroma, angle) },
    8: themed(
      oklch(light.lightness, light.chroma, shade),
      oklch(dark.lightness, dark.chroma, angle),
    ),
    code: themed(mixWithInk(`{colors.${hue}.8}`, 82), `{colors.${hue}.8}`),
    deep: { value: deepColor(hue) },
    ink: themed(mixWithInk(`{colors.${hue}.8}`, 88), `{colors.${hue}.8}`),
  };
}

function disjoint<T extends object>(base: T, ...extras: T[]): T {
  const merged = { ...base };
  for (const extra of extras) {
    const shared = Object.keys(extra).filter((key) => key in merged);
    if (shared.length > 0) {
      throw new Error(`globalCss keys defined twice: ${shared.join(', ')}`);
    }
    Object.assign(merged, extra);
  }
  return merged;
}

const schemeConditions: Record<string, string> = {};
for (const hue of hues) {
  schemeConditions[`scheme${capitalize(hue)}`] = `[data-scheme=${hue}] &`;
}

export default defineConfig({
  conditions: {
    extend: {
      dark: '.dark &',
      ending: '&[data-ending-style]',
      hover: { '@media (hover: hover)': { '&:is(:hover, [data-hover])': '@slot' } },
      ...schemeConditions,
      starting: '&[data-starting-style]',
      swiping: '&[data-swiping]',
    },
  },
  globalCss: disjoint(
    {
      '::selection': { bg: 'border.scheme', color: 'text.neutral.strong' },
      ':focus-visible': {
        outline: '1px solid {colors.border.neutral.strong}',
        outlineOffset: '{spacing.ring}',
      },
      ':where(:focus-visible)': { borderRadius: 'xs' },
      '@media print': {
        '[data-print-hide]': { display: 'none !important' },
        body: { bg: 'bg.paper' },
      },
      '*': { fontSizeAdjust: 'ex-height 0.53' },
      '*, ::before, ::after': { cornerShape: 'squircle' },
      a: { color: 'inherit', textDecoration: 'none' },
      body: {
        bg: 'bg.base',
        color: 'text.neutral.strong',
        fontFamily: 'sans',
        fontFeatureSettings: "'ss01', 'cv11'",
        letterSpacing: 'body',
        WebkitFontSmoothing: 'antialiased',
      },
      'code, kbd, samp, pre': { fontFamily: 'mono' },
      html: {
        lineHeight: 'normal',
        overflowWrap: 'break-word',
        scrollbarGutter: 'stable',
        wordBreak: 'keep-all',
      },
      'math, math *': { fontSizeAdjust: 'none' },
    },
    pageTransitionCss,
    proseMirrorCss,
  ),
  include: ['./src/**/*.{ts,tsx}'],
  jsxFramework: 'react',
  outdir: 'styled-system',
  preflight: true,
  presets: [presetBase],
  strictPropertyValues: true,
  strictTokens: true,
  theme: {
    breakpoints: { lg: '1024px', md: '768px', sm: '640px', xl: '1280px' },
    keyframes: {
      ...pageTransitionKeyframes,
      ...proseMirrorKeyframes,
      shimmer: { from: { backgroundPosition: '100% 0' }, to: { backgroundPosition: '-100% 0' } },
      spin: { to: { transform: 'rotate(360deg)' } },
    },
    semanticTokens: {
      colors: {
        activity: scale(activity),
        bg: {
          activity: {
            0: { value: '{colors.activity.1}' },
            1: { value: '{colors.activity.2}' },
            2: { value: '{colors.activity.3}' },
            3: { value: '{colors.activity.4}' },
            4: { value: '{colors.activity.5}' },
          },
          backdrop: themed('{colors.scrim.light}', '{colors.scrim.dark}'),
          base: { value: '{colors.neutral.1}' },
          block: { value: '{colors.neutral.3}' },
          card: { value: '{colors.neutral.3}' },
          danger: {
            soft: { value: '{colors.bg.red.soft}' },
            solid: { value: '{colors.bg.red.deep}' },
          },
          glass: themed('{colors.glass.light}', '{colors.glass.dark}'),
          neutral: {
            soft: { value: '{colors.neutral.4}' },
            solid: { value: '{colors.neutral.9}' },
          },
          paper: { value: '{colors.paper}' },
          progress: { value: '{colors.mix.progress}' },
          scheme: {
            deep: byScheme((hue) => `{colors.bg.${hue}.deep}`, '{colors.neutral.9}'),
            soft: byScheme((hue) => `{colors.bg.${hue}.soft}`, '{colors.neutral.4}'),
            solid: byScheme((hue) => `{colors.bg.${hue}.solid}`, '{colors.neutral.9}'),
          },
          segment: { value: '{colors.neutral.5}' },
          surface: { value: '{colors.neutral.2}' },
          ...perHue((hue) => ({
            deep: { value: `{colors.${hue}.deep}` },
            soft: { value: `{colors.${hue}.4}` },
            solid: { value: `{colors.${hue}.7}` },
          })),
        },
        border: {
          danger: { value: '{colors.border.red}' },
          neutral: {
            DEFAULT: { value: '{colors.neutral.5}' },
            strong: { value: '{colors.neutral.6}' },
          },
          paper: { value: '{colors.paper.line}' },
          scheme: byScheme((hue) => `{colors.border.${hue}}`, '{colors.neutral.6}'),
          ...perHue((hue) => ({ value: `{colors.${hue}.5}` })),
        },
        neutral: scale(neutral),
        text: {
          code: {
            function: { value: '{colors.blue.code}' },
            keyword: { value: '{colors.violet.code}' },
            number: { value: '{colors.orange.code}' },
            string: { value: '{colors.green.code}' },
            type: { value: '{colors.teal.code}' },
          },
          danger: { value: '{colors.text.red}' },
          neutral: {
            DEFAULT: { value: '{colors.neutral.8}' },
            strong: { value: '{colors.neutral.9}' },
            subtle: { value: '{colors.mix.subtle}' },
          },
          on: {
            danger: {
              soft: { value: '{colors.text.on.red.soft}' },
              solid: { value: '{colors.text.on.red.solid}' },
            },
            neutral: {
              soft: { value: '{colors.neutral.9}' },
              solid: {
                DEFAULT: { value: '{colors.neutral.1}' },
                muted: { value: '{colors.mix.onSolidMuted}' },
              },
            },
            scheme: {
              deep: byScheme(() => white, '{colors.neutral.1}'),
              soft: byScheme((hue) => `{colors.text.on.${hue}.soft}`, '{colors.neutral.9}'),
              solid: byScheme((hue) => `{colors.text.on.${hue}.solid}`, '{colors.neutral.1}'),
            },
            ...perHue((hue) => ({
              soft: { value: `{colors.${hue}.ink}` },
              solid: { value: palette[hue].onSolid === 'white' ? white : ink },
            })),
          },
          paper: {
            DEFAULT: { value: '{colors.paper.ink}' },
            muted: { value: '{colors.paper.muted}' },
          },
          placeholder: { value: '{colors.mix.placeholder}' },
          scheme: byScheme((hue) => `{colors.text.${hue}}`, '{colors.neutral.9}'),
          success: { value: '{colors.text.green}' },
          ...perHue((hue) => ({ value: `{colors.${hue}.8}` })),
        },
        ...perHue(hueSteps),
      },
      shadows: {
        control: { outline: { value: 'inset 0 0 0 1px {colors.border.neutral.strong}' } },
        divider: {
          bottom: { value: 'inset 0 -1px 0 {colors.border.neutral}' },
          top: { value: 'inset 0 1px 0 {colors.border.neutral}' },
        },
        drop: {
          after: { value: '0 6px 0 -4px {colors.bg.scheme.solid}' },
          before: { value: '0 -6px 0 -4px {colors.bg.scheme.solid}' },
        },
        field: {
          invalid: { value: 'inset 0 0 0 1px {colors.border.danger}' },
        },
        hairline: themed(
          'inset 0 0 0 1px color-mix(in oklch, {colors.text.neutral.strong} 9%, transparent)',
          'inset 0 0 0 1px color-mix(in oklch, {colors.text.neutral.strong} 11%, transparent)',
        ),
        keycap: {
          value:
            'inset 0 0 0 1px {colors.border.neutral}, inset 0 -1.5px 0 {colors.border.neutral.strong}',
        },
        lift: themed(
          '0 1px 2px #18181b0f, 0 12px 28px -8px #18181b29',
          '0 1px 2px #00000066, 0 14px 32px -10px #000000b3',
        ),
        popup: themed(
          'inset 0 0 0 1px {colors.border.neutral}, 0 1px 2px #18181b0f, 0 12px 28px -8px #18181b29',
          'inset 0 0 0 1px {colors.border.neutral}, 0 1px 2px #00000066, 0 14px 32px -10px #000000b3',
        ),
        rest: themed('0 1px 2px #18181b14', '0 0 0 0 #0000'),
        ring: { value: 'inset 0 0 0 1px {colors.border.neutral}' },
        sheet: themed(
          'inset 0 1px 0 {colors.border.neutral}, 0 1px 2px #18181b0f, 0 12px 28px -8px #18181b29',
          'inset 0 1px 0 {colors.border.neutral}, 0 1px 2px #00000066, 0 14px 32px -10px #000000b3',
        ),
      },
    },
    textStyles: {
      block: {
        caption: {
          value: { fontFamily: 'mono', fontSize: 'b3', letterSpacing: 'none', lineHeight: 'block' },
        },
        code: {
          value: { fontFamily: 'mono', fontSize: 'b3', letterSpacing: 'none', lineHeight: 'block' },
        },
        copy: {
          value: { fontFamily: 'mono', fontSize: 'c1', letterSpacing: 'none', lineHeight: 'none' },
        },
        dense: { value: { fontSize: 'b2', letterSpacing: 'none', lineHeight: 'dense' } },
        note: { value: { fontSize: 'b2', letterSpacing: 'none', lineHeight: 'note' } },
        toc: {
          DEFAULT: { value: { fontSize: 'b3', letterSpacing: 'body', lineHeight: 'normal' } },
          sheet: { value: { fontSize: 'b2', letterSpacing: 'body', lineHeight: 'snug' } },
          sheetSub: { value: { fontSize: 'b3', letterSpacing: 'body', lineHeight: 'snug' } },
        },
      },
      body: {
        b1: { value: { color: 'text.neutral', fontSize: 'b1', lineHeight: 'relaxed' } },
        b2: { value: { color: 'text.neutral', fontSize: 'b2', lineHeight: 'relaxed' } },
        b3: { value: { color: 'text.neutral', fontSize: 'b3', lineHeight: 'body' } },
      },
      caption: {
        c1: {
          value: {
            color: 'text.neutral',
            fontSize: 'c1',
            fontWeight: 'medium',
            letterSpacing: 'none',
            lineHeight: 'tight',
          },
        },
        c2: {
          value: {
            color: 'text.neutral',
            fontSize: 'c2',
            fontWeight: 'medium',
            letterSpacing: 'none',
            lineHeight: 'tight',
          },
        },
      },
      career: {
        alias: {
          value: {
            fontFamily: 'sans',
            fontSize: 'b3',
            fontWeight: 'regular',
            letterSpacing: 'none',
          },
        },
        award: {
          value: {
            fontFamily: 'sans',
            fontSize: 'b2',
            fontWeight: 'semibold',
            lineHeight: 'normal',
          },
        },
        initial: {
          value: { fontFamily: 'sans', fontSize: 'b3', fontWeight: 'semibold', lineHeight: 'none' },
        },
        line: { value: { fontFamily: 'sans', fontSize: 'b2', lineHeight: 'body' } },
        note: { value: { fontFamily: 'sans', fontSize: 'b3', lineHeight: 'normal' } },
        org: {
          value: {
            fontFamily: 'sans',
            fontSize: 'h4',
            fontWeight: 'bold',
            letterSpacing: 'h5',
            lineHeight: 'normal',
          },
        },
      },
      code: {
        c1: {
          value: {
            color: 'text.neutral',
            fontFamily: 'mono',
            fontSize: 'c1',
            letterSpacing: 'none',
            lineHeight: 'snug',
          },
        },
      },
      control: {
        base: {
          value: {
            fontFamily: 'sans',
            fontSize: 'b3',
            fontWeight: 'medium',
            letterSpacing: 'body',
            lineHeight: 'none',
          },
        },
        icon: {
          value: { fontFamily: 'sans', fontSize: 'c2', fontWeight: 'semibold', lineHeight: 'none' },
        },
        tiny: {
          value: {
            fontFamily: 'sans',
            fontSize: 'c1',
            fontWeight: 'medium',
            letterSpacing: 'body',
            lineHeight: 'none',
          },
        },
      },
      detail: {
        card: {
          value: {
            fontFamily: 'sans',
            fontSize: 'h6',
            fontWeight: 'semibold',
            lineHeight: 'normal',
          },
        },
        label: {
          value: { fontFamily: 'sans', fontSize: 'b3', fontWeight: 'medium', lineHeight: 'normal' },
        },
        meta: {
          value: {
            fontSize: 'b3',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: 'none',
            lineHeight: 'snug',
          },
        },
        summary: { value: { color: 'text.neutral', fontSize: 'b1', lineHeight: 'loose' } },
      },
      field: {
        value: { fontFamily: 'sans', fontSize: 'b2', fontWeight: 'regular', lineHeight: 'field' },
      },
      headline: {
        compact: {
          value: {
            fontSize: 'h1Compact',
            fontWeight: 'bold',
            letterSpacing: 'h1',
            lineHeight: 'h2',
          },
        },
        h1: {
          value: { fontSize: 'h1', fontWeight: 'bold', letterSpacing: 'h1', lineHeight: 'h1' },
        },
        h2: {
          value: { fontSize: 'h2', fontWeight: 'bold', letterSpacing: 'h2', lineHeight: 'h2' },
        },
        h3: {
          value: { fontSize: 'h3', fontWeight: 'bold', letterSpacing: 'h3', lineHeight: 'h3' },
        },
        h4: {
          value: { fontSize: 'h4', fontWeight: 'bold', letterSpacing: 'h4', lineHeight: 'h4' },
        },
        h5: {
          value: { fontSize: 'h5', fontWeight: 'heading', letterSpacing: 'h5', lineHeight: 'h4' },
        },
        h6: {
          value: { fontSize: 'h6', fontWeight: 'heading', letterSpacing: 'h6', lineHeight: 'h3' },
        },
      },
      kbd: {
        compact: {
          value: {
            fontFamily: 'sans',
            fontSize: 'c2',
            fontWeight: 'medium',
            letterSpacing: 'none',
            lineHeight: 'none',
          },
        },
        DEFAULT: {
          value: {
            fontFamily: 'sans',
            fontSize: 'c1',
            fontWeight: 'medium',
            letterSpacing: 'none',
            lineHeight: 'none',
          },
        },
      },
      label: {
        base: {
          value: { fontFamily: 'sans', fontSize: 'b2', fontWeight: 'medium', lineHeight: 'field' },
        },
        tiny: {
          value: { fontFamily: 'sans', fontSize: 'b3', fontWeight: 'medium', lineHeight: 'field' },
        },
      },
      list: {
        note: {
          value: {
            fontFamily: 'sans',
            fontSize: 'b3',
            fontWeight: 'regular',
            letterSpacing: 'none',
            lineHeight: 'normal',
          },
        },
        row: {
          value: {
            fontFamily: 'sans',
            fontSize: 'b2',
            fontWeight: 'semibold',
            lineHeight: 'normal',
          },
        },
        title: {
          value: {
            fontFamily: 'sans',
            fontSize: 'h5',
            fontWeight: 'heading',
            letterSpacing: 'h5',
            lineHeight: 'normal',
          },
        },
        year: {
          value: {
            fontFamily: 'sans',
            fontSize: 'b3',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 'medium',
            letterSpacing: 'none',
            lineHeight: 'normal',
          },
        },
      },
      meta: {
        c1: {
          value: {
            fontFamily: 'sans',
            fontSize: 'c1',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 'regular',
            letterSpacing: 'none',
            lineHeight: 'snug',
          },
        },
        c2: {
          value: {
            fontFamily: 'sans',
            fontSize: 'c2',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 'regular',
            letterSpacing: 'none',
            lineHeight: 'snug',
          },
        },
      },
      mosaic: {
        context: { value: { fontSize: 'c1', lineHeight: 'summary' } },
        summary: { value: { fontSize: 'b3', lineHeight: 'summary' } },
        title: { value: { fontWeight: 'heading', letterSpacing: 'h6', lineHeight: 'compact' } },
      },
      nav: {
        name: {
          value: {
            fontFamily: 'sans',
            fontSize: 'h6',
            fontWeight: 'bold',
            letterSpacing: 'h5',
            lineHeight: 'normal',
          },
        },
        section: {
          value: {
            fontFamily: 'sans',
            fontSize: 'h6',
            fontWeight: 'semibold',
            letterSpacing: 'body',
            lineHeight: 'normal',
          },
        },
      },
      numeric: {
        display: {
          value: {
            fontFamily: 'numeric',
            fontSize: 'h2',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 'bold',
            letterSpacing: 'numeric',
            lineHeight: 'compact',
          },
        },
      },
      prose: {
        body: {
          value: { fontFamily: 'sans', fontSize: 'b1', letterSpacing: 'none', lineHeight: 'prose' },
        },
        code: {
          value: {
            fontFamily: 'mono',
            fontSize: '0.85em',
            fontVariantLigatures: 'none',
            fontWeight: '450',
            letterSpacing: '-0.01em',
          },
        },
        h1: {
          value: {
            fontSize: 'prose.h1',
            fontWeight: 'semibold',
            letterSpacing: 'h2',
            lineHeight: 'prose.h1',
          },
        },
        h2: {
          value: {
            fontSize: 'prose.h2',
            fontWeight: 'semibold',
            letterSpacing: 'h2',
            lineHeight: 'prose.h2',
          },
        },
        h3: {
          value: {
            fontSize: 'prose.h3',
            fontWeight: 'semibold',
            letterSpacing: 'h5',
            lineHeight: 'prose.h3',
          },
        },
        h4: {
          value: {
            fontSize: 'prose.h4',
            fontWeight: 'semibold',
            letterSpacing: 'h5',
            lineHeight: 'prose',
          },
        },
        h5: {
          value: {
            fontSize: 'b1',
            fontWeight: 'semibold',
            letterSpacing: 'h5',
            lineHeight: 'prose.h5',
          },
        },
        headingCode: {
          value: {
            fontFamily: 'mono',
            fontSize: '0.94em',
            fontWeight: 'inherit',
            letterSpacing: 'inherit',
          },
        },
      },
      resume: {
        date: {
          value: {
            fontSize: 'resume.meta',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 'medium',
            letterSpacing: 'none',
            lineHeight: 'snug',
          },
        },
        foot: { value: { fontSize: 'resume.foot', fontWeight: 'medium', letterSpacing: 'none' } },
        label: {
          value: {
            fontSize: 'resume.label',
            fontWeight: 'semibold',
            letterSpacing: 'label',
            lineHeight: 'snug',
            textTransform: 'uppercase',
          },
        },
        name: {
          value: {
            fontSize: 'resume.name',
            fontWeight: 'bold',
            letterSpacing: 'h1',
            lineHeight: 'tight',
          },
        },
        note: { value: { fontSize: 'resume.note', letterSpacing: 'none', lineHeight: 'paper' } },
        title: {
          value: {
            fontSize: 'resume.body',
            fontWeight: 'heading',
            letterSpacing: 'none',
            lineHeight: 'normal',
          },
        },
      },
      search: {
        footer: {
          value: {
            fontFamily: 'sans',
            fontSize: 'c2',
            fontWeight: 'regular',
            lineHeight: 'normal',
          },
        },
        group: {
          compact: {
            value: {
              fontFamily: 'sans',
              fontSize: 'c1',
              fontWeight: 'semibold',
              lineHeight: 'tight',
            },
          },
          DEFAULT: {
            value: {
              fontFamily: 'sans',
              fontSize: 'c2',
              fontWeight: 'semibold',
              lineHeight: 'tight',
            },
          },
        },
        input: {
          compact: {
            value: {
              fontFamily: 'sans',
              fontSize: 'h5',
              fontWeight: 'medium',
              lineHeight: 'normal',
            },
          },
          DEFAULT: {
            value: { fontFamily: 'sans', fontSize: 'b1', fontWeight: 'medium', lineHeight: 'snug' },
          },
        },
        meta: {
          value: { fontFamily: 'sans', fontSize: 'c1', fontWeight: 'regular', lineHeight: 'none' },
        },
        option: {
          compact: {
            value: {
              fontFamily: 'sans',
              fontSize: 'h6',
              fontWeight: 'medium',
              lineHeight: 'compact',
            },
          },
          DEFAULT: {
            value: {
              fontFamily: 'sans',
              fontSize: 'b2',
              fontWeight: 'medium',
              lineHeight: 'compact',
            },
          },
        },
      },
    },
    tokens: {
      animations: {
        none: { value: 'none' },
        shimmer: { value: 'shimmer 1.8s linear infinite' },
        spin: { value: 'spin 0.8s linear infinite' },
      },
      blurs: { backdrop: { value: '4px' }, glass: { value: '12px' } },
      borderWidths: {
        hairline: { value: '1px' },
        none: { value: '0' },
        quote: { value: '2px' },
        stroke: { value: '1.8' },
        tick: { value: '3' },
      },
      colors: {
        glass: { dark: { value: '#1b1b1f73' }, light: { value: '#ffffff80' } },
        mix: {
          onSolidMuted: {
            value: 'color-mix(in oklab, {colors.neutral.1} 55%, {colors.neutral.9})',
          },
          placeholder: {
            value: 'color-mix(in oklab, {colors.neutral.8} 42%, {colors.neutral.1})',
          },
          progress: { value: 'color-mix(in oklab, {colors.neutral.9} 13%, {colors.neutral.4})' },
          subtle: { value: 'color-mix(in oklab, {colors.neutral.8} 65%, {colors.neutral.1})' },
        },
        paper: {
          DEFAULT: { value: white },
          ink: { value: ink },
          line: { value: '#18181b17' },
          muted: { value: '#5f5f68' },
        },
        scrim: { dark: { value: '#000000a6' }, light: { value: '#18181b38' } },
      },
      durations: {
        fast: { value: '150ms' },
        instant: { value: '0s' },
        normal: { value: '250ms' },
        press: { value: '90ms' },
        roll: { value: '360ms' },
        slow: { value: '440ms' },
      },
      easings: {
        exit: { value: 'cubic-bezier(.4, 0, 1, 1)' },
        out: { value: 'cubic-bezier(.2, 0, 0, 1)' },
        settle: { value: 'cubic-bezier(.16, 1, .3, 1)' },
        spring: { value: 'cubic-bezier(.34, 1.56, .64, 1)' },
      },
      fonts: {
        mono: { value: "'Paper Mono Variable', ui-monospace, monospace" },
        numeric: { value: "'Allo Numeric', 'Pretendard GOV Variable', system-ui, sans-serif" },
        sans: { value: "'Pretendard GOV Variable', system-ui, sans-serif" },
      },
      fontSizes: {
        b1: { value: '16px' },
        b2: { value: '14px' },
        b3: { value: '13px' },
        c1: { value: '12px' },
        c2: { value: '11px' },
        h1: { value: '40px' },
        h1Compact: { value: '32px' },
        h2: { value: '28px' },
        h3: { value: '22px' },
        h4: { value: '18px' },
        h5: { value: '16px' },
        h6: { value: '15px' },
        prose: {
          h1: { value: '32px' },
          h2: { value: '26px' },
          h3: { value: '22px' },
          h4: { value: '18px' },
        },
        resume: {
          body: { value: '13.5px' },
          foot: { value: '10.5px' },
          label: { value: '11px' },
          meta: { value: '11.5px' },
          name: { value: '30px' },
          note: { value: '12px' },
        },
      },
      fontWeights: {
        bold: { value: '700' },
        heading: { value: '650' },
        medium: { value: '500' },
        regular: { value: '400' },
        semibold: { value: '600' },
      },
      letterSpacings: {
        body: { value: '-0.006em' },
        h1: { value: '-0.03em' },
        h2: { value: '-0.025em' },
        h3: { value: '-0.02em' },
        h4: { value: '-0.018em' },
        h5: { value: '-0.015em' },
        h6: { value: '-0.01em' },
        label: { value: '0.08em' },
        none: { value: '0' },
        numeric: { value: '-0.04em' },
      },
      lineHeights: {
        block: { value: '24px' },
        body: { value: '1.65' },
        comfortable: { value: '1.7' },
        compact: { value: '1.3' },
        dense: { value: '20px' },
        denseMeta: { value: '16px' },
        field: { value: '1.5' },
        h1: { value: '1.12' },
        h2: { value: '1.2' },
        h3: { value: '1.3' },
        h4: { value: '1.4' },
        loose: { value: '1.75' },
        none: { value: '1' },
        normal: { value: 'normal' },
        note: { value: '22px' },
        paper: { value: '1.6' },
        prose: {
          DEFAULT: { value: '28px' },
          h1: { value: '40px' },
          h2: { value: '34px' },
          h3: { value: '30px' },
          h5: { value: '24px' },
        },
        relaxed: { value: '1.8' },
        snug: { value: '1.4' },
        summary: { value: '1.55' },
        tight: { value: '1.2' },
      },
      opacity: {
        disabled: { value: '0.45' },
        dragging: { value: '0.4' },
        hidden: { value: '0' },
        hover: { value: '0.06' },
        muted: { value: '0.85' },
        press: { value: '0.1' },
        solidHover: { value: '0.12' },
        solidPress: { value: '0.2' },
        visible: { value: '1' },
        watermark: { value: '0.16' },
      },
      radii: {
        '2xl': { value: '24px' },
        '3xl': { value: '32px' },
        activity: { value: '45%' },
        code: { value: '0.36em' },
        control: { value: 'calc({sizes.control} / 2)' },
        field: { DEFAULT: { value: '16px' }, tiny: { value: '12px' } },
        full: { value: '999px' },
        grab: { value: '2px' },
        lg: { value: '16px' },
        md: { value: '12px' },
        menu: { value: 'calc({sizes.menu.tile.height} / 2 + {spacing.xs})' },
        none: { value: '0' },
        panel: { value: '20px' },
        sm: { value: '8px' },
        xl: { value: '20px' },
        xs: { value: '6px' },
      },
      sizes: {
        a4: { height: { value: '297mm' }, width: { value: '210mm' } },
        activity: { legend: { value: '10px' } },
        anchor: { value: '1.2em' },
        avatar: { value: '28px' },
        block: { fold: { value: '296px' }, step: { value: '24px' }, tableHead: { value: '40px' } },
        callout: { icon: { value: '28px' } },
        chip: { DEFAULT: { value: '26px' }, input: { value: '80px' }, remove: { value: '20px' } },
        control: {
          DEFAULT: { value: '32px' },
          tiny: { value: '26px' },
          touch: { value: '44px' },
        },
        deploy: { value: '232px' },
        dialog: { DEFAULT: { value: '400px' }, form: { value: '560px' } },
        dot: { value: '7px' },
        drawer: { DEFAULT: { value: '272px' }, max: { value: 'calc(100vw - 48px)' } },
        field: {
          area: { value: '104px' },
          compact: { value: '36px' },
          DEFAULT: { value: '40px' },
          drop: { value: '120px' },
          label: { value: '72px' },
          tiny: { value: '32px' },
        },
        file: { preview: { value: '48px' } },
        filter: { value: '248px' },
        fit: { value: 'fit-content' },
        full: { value: '100%' },
        grab: { height: { value: '4px' }, width: { value: '36px' } },
        hairline: { value: '1px' },
        home: {
          avatar: { value: '64px' },
          avatarCompact: { value: '52px' },
          link: { value: '18px' },
          signature: { value: '48px' },
        },
        icon: {
          chip: { value: '12px' },
          DEFAULT: { value: '16px' },
          drop: { value: '24px' },
          heading: { value: '0.8em' },
          tiny: { value: '14px' },
        },
        input: { value: '240px' },
        kbd: { compact: { value: '18px' }, DEFAULT: { value: '20px' } },
        link: { kind: { value: '132px' } },
        max: { value: 'max-content' },
        menu: {
          DEFAULT: { value: '148px' },
          tile: { height: { value: '36px' }, width: { value: '108px' } },
        },
        mosaic: {
          cell: { value: '84px' },
          mark: { value: '44px' },
          markFirst: { value: '72px' },
          tile: { value: '100px' },
        },
        option: { value: '34px' },
        page: {
          DEFAULT: { value: `${String(pageWidth)}px` },
          end: { value: '96px' },
          wide: { value: 'calc({sizes.page} + {spacing.toc.gap} + {sizes.toc})' },
        },
        picker: {
          cell: { value: '36px' },
          DEFAULT: { value: '260px' },
          icon: { value: '304px' },
          iconList: { value: '314px' },
          list: { value: '280px' },
          month: { value: '232px' },
          wide: { value: '360px' },
        },
        post: { date: { value: '110px' } },
        rail: { compact: { value: '96px' }, DEFAULT: { value: '120px' } },
        resize: { handle: { value: '32px' } },
        row: { date: { value: '132px' }, DEFAULT: { value: '40px' } },
        screen: { value: '100dvh' },
        scroll: { bar: { value: '6px' } },
        search: {
          DEFAULT: { value: '620px' },
          list: { value: 'min(56dvh, 480px)' },
          option: { compact: { value: '56px' }, DEFAULT: { value: '40px' } },
        },
        swatch: { value: '18px' },
        switch: {
          height: { value: '20px' },
          thumb: { value: '16px' },
          width: { value: '36px' },
        },
        thumb: { value: '120px' },
        tile: { md: { value: '28px' }, sm: { value: '22px' } },
        toc: { value: '168px' },
        zero: { value: '0' },
      },
      spacing: {
        activity: { compact: { value: '3px' }, legend: { value: '3px' } },
        anchor: {
          gap: { value: '0.15em' },
          out: { value: '100%' },
          top: { value: 'calc(0.5lh - 0.6em)' },
        },
        block: {
          caption: { value: '88px' },
          cell: { value: '10px' },
          copy: { value: '13px' },
          gutter: { value: 'calc(16px + 2ch)' },
          icon: { value: '14px' },
          step: { value: '40px' },
          y: { value: '14px' },
        },
        career: { job: { value: '28px' }, rail: { value: '14px' } },
        chip: { inset: { value: '6px' } },
        code: { bottom: { value: '0.1em' }, inline: { value: '0.3em' }, top: { value: '0.18em' } },
        control: {
          gap: { value: '6px' },
          inline: { DEFAULT: { value: '14px' }, tiny: { value: '10px' } },
        },
        detail: { back: { value: '40px' }, block: { value: '48px' }, card: { value: '18px' } },
        dialog: { actions: { value: '16px' }, inset: { value: '24px' } },
        dot: { value: '7px' },
        field: {
          gap: { value: '8px' },
          inline: { DEFAULT: { value: '14px' }, tiny: { value: '10px' } },
          stack: { value: '20px' },
        },
        focus: { value: '2px' },
        heading: { value: '12px' },
        home: {
          header: { value: '18px' },
          section: { value: '56px' },
          sectionCompact: { value: '40px' },
        },
        inner: { value: '10px' },
        lg: { value: '24px' },
        list: { value: '18px' },
        md: { value: '16px' },
        mosaic: {
          iconTop: { value: 'calc({spacing.mosaic.pad} - 2px)' },
          markInset: { value: '14px' },
          pad: { value: '14px' },
        },
        none: { value: '0' },
        option: { gap: { value: '10px' } },
        page: {
          nav: { compact: { value: '36px' }, DEFAULT: { value: '56px' } },
          side: { value: '24px' },
          top: { value: '40px' },
        },
        picker: { gap: { value: '2px' } },
        post: {
          head: { value: '14px' },
          list: { value: '28px' },
          pager: { value: '64px' },
          row: { value: '26px' },
          rowCompact: { value: '22px' },
        },
        prose: {
          chapter: { value: '48px' },
          header: { value: '36px' },
          nested: { value: '24px' },
          section: { value: '40px' },
          subsection: { value: '28px' },
        },
        resume: {
          cols: { value: '28px' },
          compact: { end: { value: '28px' }, top: { value: '32px' }, x: { value: '22px' } },
          end: { value: '56px' },
          gap: { compact: { value: '22px' }, DEFAULT: { value: '26px' } },
          label: { value: '6px' },
          labelGap: { value: '10px' },
          paper: { value: '64px' },
          row: { value: '7px' },
        },
        ring: { value: '-1px' },
        row: { value: '20px' },
        scroll: { inset: { value: '2px' } },
        search: {
          compact: { gap: { value: '12px' }, group: { value: '18px' } },
          footer: { column: { value: '16px' }, row: { value: '6px' }, y: { value: '10px' } },
          gap: { value: '10px' },
          group: { value: '6px' },
          query: { value: '14px' },
          top: { value: 'min(14dvh, 120px)' },
        },
        segment: { gap: { value: '2px' }, inline: { value: '12px' }, inset: { value: '4px' } },
        sheet: { end: { value: '20px' }, grab: { value: '10px' } },
        sm: { value: '8px' },
        sortable: { handle: { value: 'calc({sizes.control} + {spacing.sm})' } },
        stack: { value: '12px' },
        switch: { inset: { value: '2px' } },
        toc: {
          gap: { value: '56px' },
          indent: { DEFAULT: { value: '14px' }, sheet: { value: '28px' } },
          item: { value: '5px' },
        },
        xl: { value: '32px' },
        xs: { value: '4px' },
        xxl: { value: '48px' },
      },
      zIndex: {
        nav: { value: '2' },
        overlay: { value: '40' },
        popup: { value: '50' },
        raised: { value: '1' },
      },
    },
  },
  utilities: {
    extend: {
      focusRing: {
        transform() {
          return {
            '&:focus-visible': {
              outline: '1px solid {colors.border.neutral.strong}',
              outlineOffset: '{spacing.ring}',
            },
          };
        },
        values: ['visible'],
      },
      stateLayer: {
        transform(value: 'base' | 'solid') {
          const hover = value === 'solid' ? 'opacity.solidHover' : 'opacity.hover';
          const press = value === 'solid' ? 'opacity.solidPress' : 'opacity.press';
          return {
            '@media (hover: hover)': {
              '&:is(:hover, [data-hover]):not([data-disabled])::before': { opacity: `{${hover}}` },
            },
            '&::before': {
              background: 'currentColor',
              borderRadius: 'inherit',
              content: '""',
              cornerShape: 'inherit',
              inset: '0',
              opacity: '0',
              pointerEvents: 'none',
              position: 'absolute',
              transitionDuration: 'fast',
              transitionProperty: 'opacity',
              transitionTimingFunction: 'out',
              zIndex: '-1',
            },
            '&:active:not([data-disabled])::before': { opacity: `{${press}}` },
            '&[data-highlighted]::before': { opacity: `{${hover}}` },
            isolation: 'isolate',
            position: 'relative',
          };
        },
        values: ['base', 'solid'],
      },
    },
  },
});
