import type { ReactNode } from 'react';

export interface CodeBlockProps {
  children?: ReactNode;
  code: string;
  file: string;
  kind: '' | 'diff' | 'shell';
  lang: string;
}

export interface CalloutProps {
  children?: ReactNode;
  title?: string;
  tone: 'caution' | 'important' | 'note' | 'tip' | 'warning';
}

export interface DetailsProps {
  children?: ReactNode;
  summary: string;
}

export interface KeysProps {
  keys: string;
  os?: string;
}

export interface WikilinkProps {
  children?: ReactNode;
  missing: boolean;
  slug: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-callout': CalloutProps;
      'md-code': CodeBlockProps;
      'md-details': DetailsProps;
      'md-keys': KeysProps;
      'md-wikilink': WikilinkProps;
    }
  }
}
