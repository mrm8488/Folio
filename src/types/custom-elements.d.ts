import type { DetailedHTMLProps, HTMLAttributes } from 'react';

interface DuoHingeSensorProps
  extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
  angle?: number | string;
  axis?: 'vertical' | 'horizontal';
}

interface DuoArrangementViewProps
  extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
  angle?: number | string;
  posture?: 'closed' | 'tabletop' | 'book' | 'flat';
  axis?: 'vertical' | 'horizontal';
  bookmarked?: string | boolean;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'duo-hinge-sensor': DuoHingeSensorProps;
      'duo-arrangement-view': DuoArrangementViewProps;
    }
  }
}
