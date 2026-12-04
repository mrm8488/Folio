export type DuoPosture = 'closed' | 'tabletop' | 'book' | 'flat';

export type DuoActiveDisplay = 'outer-5.4' | 'inner-7.6';

export type SizeClass = 'compact' | 'regular';

export type FoldAxis = 'vertical' | 'horizontal';

export interface DuoSDKState {
  hingeAngle: number; // 0 (closed) to 180 (flat)
  posture: DuoPosture;
  activeDisplay: DuoActiveDisplay;
  foldAxis: FoldAxis;
  horizontalSizeClass: SizeClass;
  verticalSizeClass: SizeClass;
  creaseWidthPt: number;
  toolbarAxis: 'vertical-trailing' | 'bottom-thumb';
  physicalDimensionsInch: {
    diagonal: number;
    width: number;
    height: number;
  };
  usesNativeViewportSegments: boolean;
}

export type PaperRuling = 'dots' | 'ruled' | 'grid' | 'blank';

export type LeftModuleType = 'daily' | 'habits' | 'moodboard' | 'notes';

export type RightMode = 'write' | 'sketch';

export interface PriorityTask {
  id: string;
  text: string;
  done: boolean;
}

export interface TimeBlock {
  id: string;
  time: string;
  label: string;
}

export interface HabitTrack {
  id: string;
  name: string;
  days: boolean[]; // 7 days Mon-Sun
}

export interface MoodboardPin {
  id: string;
  imageUrl: string;
  caption: string;
  location: string;
}

export interface PocketSlip {
  id: string;
  text: string;
  createdAt: string;
  source: 'outer-5.4' | 'tabletop-pad';
}

export interface NotebookSpread {
  id: string;
  leftPageNumber: number;
  rightPageNumber: number;
  title: string;
  dateLabel: string;
  ruling: PaperRuling;
  leftModule: LeftModuleType;
  priorities: PriorityTask[];
  schedule: TimeBlock[];
  habits: HabitTrack[];
  moodboardPins: MoodboardPin[];
  leftNotes: string;
  rightHeading: string;
  rightBody: string;
  pullQuote: string;
  sketchDataUrl: string | null;
  bookmarked: boolean;
}

export type AppSection = 'notebook' | 'tabletop' | 'pocket' | 'ios';
