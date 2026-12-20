export const hues = [
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'sky',
  'blue',
  'violet',
  'pink',
] as const;

export type Hue = (typeof hues)[number];

interface HueValues {
  angle: number;
  dark: { chroma: number; lightness: number };
  deep?: { angle: number; chroma: number; lightness: number };
  light: { chroma: number; lightness: number };
  onSolid: 'ink' | 'white';
  solid: { chroma: number; lightness: number };
}

export const palette: Record<Hue, HueValues> = {
  blue: {
    angle: 258,
    dark: { chroma: 0.132, lightness: 0.74 },
    light: { chroma: 0.241, lightness: 0.573 },
    onSolid: 'white',
    solid: { chroma: 0.243, lightness: 0.578 },
  },
  green: {
    angle: 150,
    dark: { chroma: 0.19, lightness: 0.8 },
    light: { chroma: 0.198, lightness: 0.541 },
    onSolid: 'ink',
    solid: { chroma: 0.276, lightness: 0.74 },
  },
  orange: {
    angle: 50,
    dark: { chroma: 0.145, lightness: 0.8 },
    light: { chroma: 0.165, lightness: 0.578 },
    onSolid: 'ink',
    solid: { chroma: 0.214, lightness: 0.74 },
  },
  pink: {
    angle: 350,
    dark: { chroma: 0.19, lightness: 0.76 },
    light: { chroma: 0.26, lightness: 0.597 },
    onSolid: 'white',
    solid: { chroma: 0.274, lightness: 0.604 },
  },
  red: {
    angle: 25,
    dark: { chroma: 0.165, lightness: 0.76 },
    light: { chroma: 0.19, lightness: 0.56 },
    onSolid: 'white',
    solid: { chroma: 0.266, lightness: 0.601 },
  },
  sky: {
    angle: 225,
    dark: { chroma: 0.132, lightness: 0.8 },
    light: { chroma: 0.132, lightness: 0.554 },
    onSolid: 'ink',
    solid: { chroma: 0.175, lightness: 0.72 },
  },
  teal: {
    angle: 182,
    dark: { chroma: 0.175, lightness: 0.8 },
    light: { chroma: 0.126, lightness: 0.547 },
    onSolid: 'ink',
    solid: { chroma: 0.174, lightness: 0.74 },
  },
  violet: {
    angle: 285,
    dark: { chroma: 0.131, lightness: 0.75 },
    light: { chroma: 0.242, lightness: 0.587 },
    onSolid: 'white',
    solid: { chroma: 0.243, lightness: 0.592 },
  },
  yellow: {
    angle: 88,
    dark: { chroma: 0.17, lightness: 0.8 },
    deep: { angle: 68, chroma: 0.165, lightness: 0.63 },
    light: { chroma: 0.126, lightness: 0.564 },
    onSolid: 'ink',
    solid: { chroma: 0.197, lightness: 0.86 },
  },
};

export const ink = '#18181b';
export const white = '#ffffff';

export const neutral = {
  dark: [
    '#0c0c0e',
    '#151518',
    '#18181b',
    '#1b1b1f',
    '#f4f4f51c',
    '#f4f4f52b',
    '#4a4a52',
    '#b1b1ba',
    '#f4f4f5',
  ],
  light: [
    '#fcfcfc',
    white,
    '#f8f8f9',
    '#f2f2f4',
    '#18181b17',
    '#18181b24',
    '#a8a8b0',
    '#5f5f68',
    ink,
  ],
} as const;

export const activity = {
  dark: ['#1c1c20', '#2b2b31', '#43434b', '#6a6a74', '#b4b4bc'],
  light: ['#ececef', '#d9d9de', '#b3b3ba', '#85858e', '#5a5a63'],
} as const;

export function oklch(lightness: number, chroma: number, angle: number) {
  return `oklch(${String(lightness)} ${String(chroma)} ${String(angle)})`;
}

export function deepColor(hue: Hue) {
  const { angle, deep, solid } = palette[hue];
  return deep
    ? oklch(deep.lightness, deep.chroma, deep.angle)
    : oklch(Math.min(solid.lightness, 0.56), solid.chroma, angle);
}
