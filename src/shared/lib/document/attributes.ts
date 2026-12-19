export const calloutTones = ['note', 'tip', 'important', 'warning', 'caution'] as const;
export type CalloutTone = (typeof calloutTones)[number];

export const figureAligns = ['center', 'wide', 'left', 'right'] as const;
export type FigureAlign = (typeof figureAligns)[number];
